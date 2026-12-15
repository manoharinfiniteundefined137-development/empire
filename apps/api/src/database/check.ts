import {
  checkDatabaseConnection,
  closeDatabasePool,
  getDatabasePool,
} from "./pool.js";

import { logger } from "../config/logger.js";

async function main() {
  try {
    const connection = await checkDatabaseConnection();

    logger.info(connection, "PostgreSQL connection successful");

    const database = getDatabasePool();

    const result = await database.query(`
      SELECT
        id,
        name,
        description,
        status,
        created_at,
        updated_at
      FROM projects
      ORDER BY created_at DESC, id DESC
    `);

    console.table(result.rows);

    logger.info(
      { totalProjects: result.rowCount },
      "Database verification completed",
    );
  } catch (error) {
    logger.error({ err: error }, "Database verification failed");

    process.exitCode = 1;
  } finally {
    try {
      await closeDatabasePool();
    } catch (error) {
      logger.error({ err: error }, "Failed to close PostgreSQL pool");

      process.exitCode = 1;
    }
  }
}

void main();
