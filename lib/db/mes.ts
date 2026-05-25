import sql from "mssql";

const globalForPool = globalThis as typeof globalThis & {
  mesPool?: sql.ConnectionPool;
};

function getConfig(): sql.config {
  const server = process.env.MES_DB_SERVER;
  const database = process.env.MES_DB_NAME ?? "MES_DB";
  const user = process.env.MES_DB_USER;
  const password = process.env.MES_DB_PASSWORD;
  const port = process.env.MES_DB_PORT
    ? Number(process.env.MES_DB_PORT)
    : 1433;

  if (!server || !user || !password) {
    throw new Error(
      "Missing MES_DB_SERVER, MES_DB_USER, or MES_DB_PASSWORD in environment",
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

export async function getMesPool(): Promise<sql.ConnectionPool> {
  if (globalForPool.mesPool?.connected) {
    return globalForPool.mesPool;
  }

  const pool = await new sql.ConnectionPool(getConfig()).connect();
  globalForPool.mesPool = pool;
  return pool;
}
