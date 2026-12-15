import pg from "pg";

import { getDatabaseConfig } from "../config/database.js";
import { logger } from "../config/logger.js";

const { Pool } = pg;

let pool: pg.Pool | undefined;

export function getDatabasePool(): pg.Pool {
  if (pool) {
    return pool;
  }

  const config = getDatabaseConfig();

  pool = new Pool({
    connectionString: config.DATABASE_URL,

    max: config.DB_POOL_MAX,

    idleTimeoutMillis: config.DB_IDLE_TIMEOUT_MS,

    connectionTimeoutMillis: config.DB_CONNECTION_TIMEOUT_MS,

    application_name: "empire-api",
  });

  pool.on("error", (error) => {
    logger.error({ err: error }, "Unexpected PostgreSQL pool error");
  });

  return pool;
}

export async function checkDatabaseConnection() {
  const database = getDatabasePool();

  const result = await database.query<{
    database_name: string;
    database_time: Date;
  }>(`
    SELECT
      current_database() AS database_name,
      NOW() AS database_time
  `);

  const row = result.rows[0];

  if (!row) {
    throw new Error("Database health query returned no result");
  }

  return {
    database: row.database_name,
    timestamp: row.database_time,
  };
}

export async function closeDatabasePool() {
  if (!pool) {
    return;
  }

  const activePool = pool;

  pool = undefined;

  await activePool.end();
}
