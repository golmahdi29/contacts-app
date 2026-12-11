import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);

function readBoolean(name, fallback) {
  const value = process.env[name];
  if (value === undefined || value === "") return fallback;
  return ["true", "1", "yes", "on"].includes(value.toLowerCase());
}

function readInteger(name, fallback) {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export function getAuthMode() {
  return process.env.DB_AUTH_MODE === "sql" ? "sql" : "windows";
}

/**
 * Only one driver module may be loaded per process: both mssql entry points
 * share a global driver reference, and importing them together makes the last
 * one win. Load the requested driver lazily and exactly once.
 */
export function loadSqlModule(authMode = getAuthMode()) {
  return authMode === "sql" ? require("mssql") : require("mssql/msnodesqlv8");
}

export function getDatabaseName() {
  return process.env.DB_NAME || "ContactsDb";
}

export function quoteDatabaseName(name) {
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error(
      "DB_NAME may only contain letters, numbers and underscores. Refusing to build an unsafe identifier.",
    );
  }
  return `[${name}]`;
}

export function createConnectionSettings(database) {
  const authMode = getAuthMode();
  const settings = {
    server: process.env.DB_SERVER || ".",
    database,
    connectionTimeout: readInteger("DB_CONNECTION_TIMEOUT_MS", 15000),
    requestTimeout: readInteger("DB_REQUEST_TIMEOUT_MS", 15000),
    pool: {
      max: readInteger("DB_POOL_MAX", 10),
      min: readInteger("DB_POOL_MIN", 0),
      idleTimeoutMillis: 30000,
    },
    options: {
      encrypt: readBoolean("DB_ENCRYPT", false),
      trustServerCertificate: readBoolean("DB_TRUST_SERVER_CERTIFICATE", true),
    },
  };

  if (authMode === "windows") {
    settings.driver =
      process.env.DB_DRIVER || "SQL Server Native Client 11.0";
    settings.options.trustedConnection = true;
    return { authMode, sql: loadSqlModule(authMode), config: settings };
  }

  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  if (!user || !password) {
    throw new Error(
      "DB_AUTH_MODE=sql requires DB_USER and DB_PASSWORD environment variables.",
    );
  }

  settings.user = user;
  settings.password = password;
  const port = Number.parseInt(process.env.DB_PORT ?? "", 10);
  if (Number.isFinite(port) && port > 0) settings.port = port;

  return { authMode, sql: loadSqlModule(authMode), config: settings };
}

export async function openPool(database) {
  const { sql, config, authMode } = createConnectionSettings(database);
  const pool = new sql.ConnectionPool(config);
  try {
    await pool.connect();
    return { pool, sql, authMode };
  } catch (error) {
    await pool.close().catch(() => {});
    throw error;
  }
}

export function readSchemaSql() {
  return readFileSync(new URL("../database/schema.sql", import.meta.url), "utf8");
}
