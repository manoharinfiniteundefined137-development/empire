import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env.js";
import { openApiDocument } from "./config/openapi.js";
import { requestLogger } from "./middleware/request-logger.middleware.js";
import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";
import projectRoutes from "./modules/projects/project.routes.js";
import { systemRouter } from "./modules/system/system.routes.js";

const app = express();

app.disable("x-powered-by");

// 1. Logging & security headers
app.use(requestLogger);
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
  }),
);

// 2. Rate limiting & body parsing
app.use("/api", apiRateLimiter);
app.use(
  express.json({
    limit: "1mb",
  }),
);

// 3. System health & readiness endpoints
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "EMPIRE API",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use(systemRouter);

// 4. API documentation (non-production only)
if (process.env.NODE_ENV !== "production") {
  app.get("/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
}

// 5. Domain API modules
app.use("/api/v1/projects", projectRoutes);

// 6. Catch-all 404 handler (after all valid routes)
app.use(notFound);

// 7. Centralized error handler (final middleware)
app.use(errorHandler);

export default app;
