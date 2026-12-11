import type { config as MsSqlConfig, ConnectionPool } from "mssql";
import { DatabaseUnavailableError } from "@/domain/errors";

type MsSqlModule = typeof import("mssql");

let sqlModulePromise: Promise<MsSqlModule> | null = null;
let poolPromise: Promise<ConnectionPool> | null = null;

function readBoolean(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  if (value === undefined || value === "") return fallback;
  return ["true", "1", "yes", "on"].includes(value.toLowerCase());
}

function readInteger(name: string, fallback: number): number {
  const parsed = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/**
 * Both `mssql` and `mssql/msnodesqlv8` share a single global driver reference.
 * Loading them together makes the last one win, so only the configured driver
 * is imported and it is cached for the lifetime of the process.
 */
function getSqlModule(): Promise<MsSqlModule> {
  if (!sqlModulePromise) {
    sqlModulePromise =
      process.env.DB_AUTH_MODE === "sql"
        ? import("mssql").then(
            (module) =>
              ((module as { default?: MsSqlModule }).default ??
                module) as MsSqlModule,
          )
        : import("mssql/msnodesqlv8").then(
            (module) =>
              ((module as { default?: MsSqlModule }).default ??
                module) as MsSqlModule,
          );
  }

  return sqlModulePromise;
}

function buildConfig(database: string): MsSqlConfig {
  const config: MsSqlConfig = {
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

  if (process.env.DB_AUTH_MODE === "sql") {
    const user = process.env.DB_USER;
    const password = process.env.DB_PASSWORD;

    if (!user || !password) {
      throw new DatabaseUnavailableError(
        "پیکربندی پایگاه داده ناقص است: نام کاربری و رمز عبور تنظیم نشده‌اند.",
      );
    }

    config.user = user;
    config.password = password;

    const port = Number.parseInt(process.env.DB_PORT ?? "", 10);
    if (Number.isFinite(port) && port > 0) config.port = port;
  } else {
    config.driver =
      process.env.DB_DRIVER || "SQL Server Native Client 11.0";
    config.options ??= {};
    config.options.trustedConnection = true;
  }

  return config;
}

async function createConnectedPool(): Promise<ConnectionPool> {
  const sql = await getSqlModule();
  const database = process.env.DB_NAME || "ContactsDb";
  const pool = new sql.ConnectionPool(buildConfig(database));

  pool.on("error", (error: Error) => {
    console.error("[database] pool error:", error.message);
  });

  try {
    return await pool.connect();
  } catch (error) {
    await pool.close().catch(() => {});
    const message =
      error instanceof Error ? error.message : "unknown connection error";
    console.error("[database] connection failed:", message);
    throw new DatabaseUnavailableError();
  }
}

export function getPool(): Promise<ConnectionPool> {
  if (!poolPromise) {
    poolPromise = createConnectedPool().catch((error: unknown) => {
      poolPromise = null;
      throw error;
    });
  }

  return poolPromise;
}

export async function closePool(): Promise<void> {
  if (!poolPromise) return;
  const promise = poolPromise;
  poolPromise = null;

  try {
    const pool = await promise;
    await pool.close();
  } catch {
    // The original connection error has already been reported.
  }
}
