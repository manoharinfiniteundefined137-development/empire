import app from "./app.js";
import { env } from "./config/env.js";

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

function shutdown(signal: string) {
  console.log(`${signal} received. Shutting down...`);

  server.close((error) => {
    if (error) {
      console.error("Shutdown failed:", error);
      process.exitCode = 1;
    } else {
      console.log("HTTP server closed");
    }
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
