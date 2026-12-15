import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { closeDatabasePool } from "./database/pool.js";
const server = app.listen(env.PORT, "127.0.0.1", () => {
  console.log("--------------------------------");
  console.log("EMPIRE API is running");
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`URL: http://127.0.0.1:${env.PORT}`);
  console.log("--------------------------------");
});

server.on("error", (error) => {
  console.error("Server startup failed:", error);
  process.exitCode = 1;
});

let isShuttingDown = false;

function shutdown(signal: string) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.info({ signal }, "Graceful shutdown initiated");

  const forceShutdown = setTimeout(() => {
    logger.error("Graceful shutdown timed out");

    process.exit(1);
  }, 10_000);

  forceShutdown.unref();

  server.close((error) => {
    void (async () => {
      try {
        if (error) {
          throw error;
        }

        logger.info("HTTP server closed successfully");

        await closeDatabasePool();

        logger.info("PostgreSQL connection pool closed");

        process.exitCode = 0;
      } catch (shutdownError) {
        logger.error({ err: shutdownError }, "Graceful shutdown failed");

        process.exitCode = 1;
      } finally {
        clearTimeout(forceShutdown);
      }
    })();
  });
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
