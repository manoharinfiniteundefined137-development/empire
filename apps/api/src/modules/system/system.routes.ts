import { Router } from "express";

import {
  checkDatabaseConnection,
  getDatabasePool,
} from "../../database/pool.js";

import { logger } from "../../config/logger.js";

export const systemRouter = Router();

systemRouter.get("/ready", async (_req, res) => {
  try {
    await checkDatabaseConnection();

    await getDatabasePool().query(`
        SELECT
          id,
          name,
          description,
          status,
          created_at,
          updated_at
        FROM public.projects
        LIMIT 0
      `);

    res.status(200).json({
      status: "ready",

      dependencies: {
        postgres: "up",
      },
    });
  } catch (error) {
    logger.error({ err: error }, "Database readiness check failed");

    res.status(503).json({
      status: "not_ready",

      dependencies: {
        postgres: "down",
      },
    });
  }
});
