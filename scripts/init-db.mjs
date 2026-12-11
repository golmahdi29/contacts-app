import {
  getAuthMode,
  getDatabaseName,
  openPool,
  quoteDatabaseName,
  readSchemaSql,
} from "./db.mjs";

const databaseName = getDatabaseName();
const quotedName = quoteDatabaseName(databaseName);

console.log(
  `Preparing database "${databaseName}" using ${getAuthMode() === "windows" ? "Windows Authentication" : "SQL Server Authentication"}...`,
);

const master = await openPool("master");

try {
  const { sql, pool } = master;
  const existing = await pool
    .request()
    .input("name", sql.NVarChar(128), databaseName)
    .query("SELECT DB_ID(@name) AS databaseId");

  if (!existing.recordset[0]?.databaseId) {
    await pool.request().query(`CREATE DATABASE ${quotedName};`);
    console.log(`Created database ${quotedName}.`);
  } else {
    console.log(`Database ${quotedName} already exists.`);
  }
} finally {
  await master.pool.close();
}

const target = await openPool(databaseName);
try {
  await target.pool.request().query(readSchemaSql());
  console.log("Schema is up to date (dbo.Contacts).");
} finally {
  await target.pool.close();
}

console.log("Database initialization completed successfully.");
