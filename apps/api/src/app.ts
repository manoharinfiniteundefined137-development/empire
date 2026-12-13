// import express from "express";
// import cors from "cors";
// import helmet from "helmet";
// import { requestLogger } from "./middleware/request-logger.middleware.js";
// import { env } from "./config/env.js";

// import projectRoutes from "./modules/projects/project.routes.js";

// import { notFound, errorHandler } from "./middleware/error.middleware.js";
// import { apiRateLimiter } from "./middleware/rate-limit.middleware.js";
// import swaggerUi from "swagger-ui-express";

// import { openApiDocument } from "./config/openapi.js";
// const app = express();
// app.use(requestLogger);
// app.use("/api", apiRateLimiter);

// app.disable("x-powered-by");

// // Security headers
// app.use(helmet());

// // Cross-origin access policy
// app.use(
//   cors({
//     origin: env.CLIENT_URL,
//   }),
// );

// // Parse JSON request bodies
// app.use(
//   express.json({
//     limit: "1mb",
//   }),
// );

// // Basic request logging
// app.use((req, res, next) => {
//   const start = performance.now();

//   res.on("finish", () => {
//     const duration = performance.now() - start;

//     console.log(
//       `${req.method} ${req.path} ` +
//         `${res.statusCode} ${duration.toFixed(2)}ms`,
//     );
//   });

//   next();
// });

// // Health check
// app.get("/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     service: "EMPIRE API",
//     status: "healthy",
//     uptime: process.uptime(),
//     timestamp: new Date().toISOString(),
//   });
// });

// // API modules
// app.use("/api/v1/projects", projectRoutes);

// // Unmatched routes
// app.use(notFound);
// if (process.env.NODE_ENV !== "production") {
//   app.get("/openapi.json", (_req, res) => {
//     res.json(openApiDocument);
//   });

//   app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
// }
// // Centralized error handling
// app.use(errorHandler);
// export default app;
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

const app = express();

app.disable("x-powered-by");

// Logging & security
app.use(requestLogger);
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
  }),
);

// Rate limiting & body parsing
app.use("/api", apiRateLimiter);
app.use(
  express.json({
    limit: "1mb",
  }),
);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "EMPIRE API",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API documentation (non-production only)
if (process.env.NODE_ENV !== "production") {
  app.get("/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));
}

// API modules
app.use("/api/v1/projects", projectRoutes);

// Unmatched routes (must come AFTER all valid routes)
app.use(notFound);

// Centralized error handling (must always be last)
app.use(errorHandler);

export default app;
