import sql from "mssql";

const globalForPool = globalThis as typeof globalThis & {
  autoscanPool?: sql.ConnectionPool;
};

function getConfig(): sql.config {
  const server = process.env.AUTOSCAN_DB_SERVER;
  const database = process.env.AUTOSCAN_DB_NAME ?? "AUTOSCAN";
  const user = process.env.AUTOSCAN_DB_USER;
  const password = process.env.AUTOSCAN_DB_PASSWORD;
  const port = process.env.AUTOSCAN_DB_PORT
    ? Number(process.env.AUTOSCAN_DB_PORT)
    : 1433;

  if (!server || !user || !password) {
    throw new Error(
      "Missing AUTOSCAN_DB_SERVER, AUTOSCAN_DB_USER, or AUTOSCAN_DB_PASSWORD in environment",
    );
  }

  return {
    server,
    database,
    user,
    password,
    port,
    options: {
      encrypt: false,
      trustServerCertificate: true,
      useUTC: true,
    },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
    requestTimeout: 3_600_000,
    connectionTimeout: 30_000,
  };
}

export async function getAutoscanPool(): Promise<sql.ConnectionPool> {
  if (globalForPool.autoscanPool?.connected) {
    return globalForPool.autoscanPool;
  }

  const pool = await new sql.ConnectionPool(getConfig()).connect();
  globalForPool.autoscanPool = pool;
  return pool;
}
