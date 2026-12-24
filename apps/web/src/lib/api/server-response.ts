import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/config/server-env";

import { ApiError, type ApiErrorCode } from "./errors";

const requestTimeoutMs = 5000;
const maximumRequestBytes = 1_048_576;
const noStoreHeaders = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

type ProjectProxyOptions<T> = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  expectedStatus: number;
  schema?: z.ZodType<T>;
  body?: string;
  location?: (data: T) => string;
};

export type ProjectBodyResult<T> =
  | { success: true; data: T }
  | { success: false; response: NextResponse };

function safeMessageForStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return "The project request is invalid.";
    case 401:
    case 403:
      return "The project request is not authorized.";
    case 404:
      return "Project not found.";
    case 409:
      return "The project request conflicts with current data.";
    case 413:
      return "The project request is too large.";
    case 429:
      return "Too many requests. Try again shortly.";
    default:
      return "The API could not complete the project request.";
  }
}

export function projectErrorResponse(
  status: number,
  message: string,
  code: ApiErrorCode = "HTTP_ERROR",
): NextResponse {
  return NextResponse.json(
    { success: false, code, message },
    { status, headers: noStoreHeaders },
  );
}

export function apiErrorResponse(
  error: unknown,
  requestSignal?: AbortSignal,
): NextResponse {
  if (
    requestSignal?.aborted ||
    (error instanceof ApiError && error.code === "REQUEST_CANCELLED")
  ) {
    return new NextResponse(null, { status: 499, headers: noStoreHeaders });
  }

  if (error instanceof ApiError) {
    console.error("Project API request failed", {
      status: error.status,
      code: error.code,
    });

    if (error.code === "HTTP_ERROR") {
      const status =
        Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
          ? error.status
          : 502;

      return projectErrorResponse(
        status,
        safeMessageForStatus(status),
        error.code,
      );
    }

    switch (error.code) {
      case "REQUEST_TIMEOUT":
        return projectErrorResponse(
          504,
          "The project request timed out.",
          error.code,
        );
      case "NETWORK_ERROR":
        return projectErrorResponse(
          503,
          "Unable to connect to the project API.",
          error.code,
        );
      case "INVALID_JSON":
      case "INVALID_RESPONSE":
        return projectErrorResponse(
          502,
          "The project API returned an invalid response.",
          error.code,
        );
      case "REQUEST_CANCELLED":
        return new NextResponse(null, { status: 499, headers: noStoreHeaders });
      case "INTERNAL_ERROR":
        return projectErrorResponse(
          500,
          "Unable to complete the project request.",
          error.code,
        );
    }
  }

  console.error("Unexpected project API proxy failure");
  return projectErrorResponse(
    500,
    "Unable to complete the project request.",
    "INTERNAL_ERROR",
  );
}

export type MutationOriginResult =
  | { success: true; origin: string }
  | { success: false; response: NextResponse };

export function verifySameOriginMutation(
  request: NextRequest,
): MutationOriginResult {
  const origin = request.headers.get("origin") ?? request.headers.get("referer");

  if (!origin) {
    return {
      success: false,
      response: projectErrorResponse(
        403,
        "The request origin could not be verified.",
      ),
    };
  }

  try {
    const protocolHeader =
      request.headers
        .get("x-forwarded-proto")
        ?.split(",", 1)[0]
        ?.trim() ?? request.nextUrl.protocol;
    const protocol = protocolHeader.endsWith(":")
      ? protocolHeader
      : `${protocolHeader}:`;
    const allowedOrigins = new Set([
      request.nextUrl.origin,
      new URL(request.url).origin,
    ]);
    const hosts = [
      request.headers.get("host"),
      request.headers.get("x-forwarded-host")?.split(",", 1)[0]?.trim(),
    ];

    for (const host of hosts) {
      if (host) {
        allowedOrigins.add(new URL(`${protocol}//${host}`).origin);
      }
    }

    if (!allowedOrigins.has(new URL(origin).origin)) {
      return {
        success: false,
        response: projectErrorResponse(
          403,
          "Cross-origin mutations are not allowed.",
        ),
      };
    }
  } catch {
    return {
      success: false,
      response: projectErrorResponse(403, "The request origin is invalid."),
    };
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return {
      success: false,
      response: projectErrorResponse(
        403,
        "Cross-origin mutations are not allowed.",
      ),
    };
  }

  return { success: true, origin: new URL(origin).origin };
}

export async function parseProjectJsonBody<T>(
  request: NextRequest,
  schema: z.ZodType<T>,
): Promise<ProjectBodyResult<T>> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return {
      success: false,
      response: projectErrorResponse(
        415,
        "Content-Type must be application/json.",
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > maximumRequestBytes) {
    return {
      success: false,
      response: projectErrorResponse(413, "The project request is too large."),
    };
  }

  let bodyText: string;

  try {
    bodyText = await request.text();
  } catch (error) {
    return {
      success: false,
      response: apiErrorResponse(error, request.signal),
    };
  }

  if (new TextEncoder().encode(bodyText).byteLength > maximumRequestBytes) {
    return {
      success: false,
      response: projectErrorResponse(413, "The project request is too large."),
    };
  }

  if (!bodyText.trim()) {
    return {
      success: false,
      response: projectErrorResponse(400, "A project request body is required."),
    };
  }

  let body: unknown;

  try {
    body = JSON.parse(bodyText);
  } catch {
    return {
      success: false,
      response: projectErrorResponse(400, "The request body is not valid JSON."),
    };
  }

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return {
      success: false,
      response: projectErrorResponse(400, "Project data did not pass validation."),
    };
  }

  return { success: true, data: parsed.data };
}

export async function proxyProjectRequest<T>(
  request: NextRequest,
  options: ProjectProxyOptions<T>,
): Promise<NextResponse> {
  const timeoutSignal = AbortSignal.timeout(requestTimeoutMs);
  const signal = AbortSignal.any([request.signal, timeoutSignal]);

  try {
    const { API_BASE_URL } = getServerEnv();
    const upstreamUrl = new URL(options.path, API_BASE_URL);
    const headers = new Headers({ Accept: "application/json" });

    if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
    }

    const upstream = await fetch(upstreamUrl, {
      method: options.method,
      headers,
      body: options.body,
      cache: "no-store",
      signal,
    });

    if (!upstream.ok) {
      throw new ApiError(
        "The upstream project API returned an error.",
        upstream.status,
        "HTTP_ERROR",
      );
    }

    if (upstream.status !== options.expectedStatus) {
      throw new ApiError(
        "The upstream project API returned an unexpected status.",
        502,
        "INVALID_RESPONSE",
      );
    }

    if (upstream.status === 204) {
      if (options.schema) {
        throw new ApiError(
          "The upstream project API returned an unexpected empty response.",
          502,
          "INVALID_RESPONSE",
        );
      }

      return new NextResponse(null, {
        status: 204,
        headers: noStoreHeaders,
      });
    }

    if (!options.schema) {
      throw new ApiError(
        "The upstream project API returned an unexpected response body.",
        502,
        "INVALID_RESPONSE",
      );
    }

    let payload: unknown;

    try {
      payload = await upstream.json();
    } catch (error) {
      if (signal.aborted) {
        throw error;
      }

      throw new ApiError(
        "The upstream project API returned invalid JSON.",
        502,
        "INVALID_JSON",
      );
    }

    const parsed = options.schema.safeParse(payload);

    if (!parsed.success) {
      throw new ApiError(
        "The upstream project API response did not match its contract.",
        502,
        "INVALID_RESPONSE",
      );
    }

    const responseHeaders = new Headers(noStoreHeaders);

    if (options.location) {
      responseHeaders.set("Location", options.location(parsed.data));
    }

    return NextResponse.json(parsed.data, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    if (request.signal.aborted) {
      return apiErrorResponse(
        new ApiError("The request was cancelled.", 499, "REQUEST_CANCELLED"),
        request.signal,
      );
    }

    if (timeoutSignal.aborted) {
      return apiErrorResponse(
        new ApiError("The request timed out.", 504, "REQUEST_TIMEOUT"),
      );
    }

    if (error instanceof ApiError) {
      return apiErrorResponse(error);
    }

    if (error instanceof TypeError) {
      return apiErrorResponse(
        new ApiError("Unable to connect to the project API.", 503, "NETWORK_ERROR"),
      );
    }

    return apiErrorResponse(error);
  }
}
