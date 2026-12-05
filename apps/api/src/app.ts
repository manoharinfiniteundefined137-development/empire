import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";

import projectRoutes from "./modules/projects/project.routes.js";

import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.disable("x-powered-by");

// Security headers
app.use(helmet());

// Cross-origin access policy
app.use(
  cors({
    origin: env.CLIENT_URL,
  }),
);

// Parse JSON request bodies
app.use(
  express.json({
    limit: "1mb",
  }),
);

// Basic request logging
app.use((req, res, next) => {
  const start = performance.now();

  res.on("finish", () => {
    const duration = performance.now() - start;

    console.log(
      `${req.method} ${req.path} ` +
        `${res.statusCode} ${duration.toFixed(2)}ms`,
    );
  });

  next();
});

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "EMPIRE API",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API modules
app.use("/api/v1/projects", projectRoutes);

// Unmatched routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;
