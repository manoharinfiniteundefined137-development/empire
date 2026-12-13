import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";

import { logger } from "../config/logger.js";

export const requestLogger = pinoHttp({
  logger,

  genReqId: (_req, res) => {
    const requestId = randomUUID();

    res.setHeader("X-Request-ID", requestId);

    return requestId;
  },

  customLogLevel: (_req, res, error) => {
    if (error || res.statusCode >= 500) {
      return "error";
    }

    if (res.statusCode >= 400) {
      return "warn";
    }

    return "info";
  },

  customSuccessMessage: () => {
    return "HTTP request completed";
  },

  customErrorMessage: () => {
    return "HTTP request failed";
  },

  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.url?.split("?")[0],
    }),

    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
});
