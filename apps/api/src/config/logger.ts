import pino from "pino";

const environment = process.env.NODE_ENV ?? "development";

const isDevelopment = environment === "development";

const isTest = environment === "test";

export const logger = pino({
  level: isTest ? "silent" : (process.env.LOG_LEVEL ?? "info"),

  base: {
    service: "empire-api",
    environment,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "password",
      "token",
      "accessToken",
      "refreshToken",
      "apiKey",
    ],
    censor: "[REDACTED]",
  },

  ...(isDevelopment
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
          },
        },
      }
    : {}),
});
