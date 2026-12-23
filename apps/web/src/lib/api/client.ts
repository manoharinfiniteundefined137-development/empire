import { z } from "zod";

import { ApiError, type ApiErrorCode } from "./errors";

type ApiRequestOptions = RequestInit & {
  timeoutMs?: number;
};

const apiErrorCodes: readonly ApiErrorCode[] = [
  "HTTP_ERROR",
  "INVALID_JSON",
  "INVALID_RESPONSE",
  "INTERNAL_ERROR",
  "REQUEST_CANCELLED",
  "REQUEST_TIMEOUT",
  "NETWORK_ERROR",
];

function isApiErrorCode(value: string): value is ApiErrorCode {
  return apiErrorCodes.some((code) => code === value);
}

async function getErrorCode(response: Response): Promise<ApiErrorCode> {
  try {
    const payload: unknown = await response.clone().json();

    if (
      typeof payload === "object" &&
      payload !== null &&
      "code" in payload &&
      typeof payload.code === "string" &&
      isApiErrorCode(payload.code)
    ) {
      return payload.code;
    }
  } catch {
    return response.status === 504 ? "REQUEST_TIMEOUT" : "HTTP_ERROR";
  }

  return response.status === 504 ? "REQUEST_TIMEOUT" : "HTTP_ERROR";
}

export function apiRequest<T>(
  url: string,
  schema: z.ZodType<T>,
  options?: ApiRequestOptions,
): Promise<T>;
export function apiRequest(
  url: string,
  schema: undefined,
  options?: ApiRequestOptions,
): Promise<void>;
export async function apiRequest<T>(
  url: string,
  schema: z.ZodType<T> | undefined,
  options: ApiRequestOptions = {},
): Promise<T | void> {
  const { timeoutMs = 8000, signal, headers, ...requestOptions } = options;

  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers: {
        Accept: "application/json",
        ...Object.fromEntries(new Headers(headers)),
      },
      signal: requestSignal,
    });

    if (response.status === 204) {
      if (schema) {
        throw new ApiError(
          "The API returned an unexpected empty response.",
          502,
          "INVALID_RESPONSE",
        );
      }

      return;
    }

    if (!response.ok) {
      const code = await getErrorCode(response);

      throw new ApiError(
        "The API request could not be completed.",
        response.status,
        code,
      );
    }

    if (!schema) {
      throw new ApiError(
        "The API returned an unexpected response body.",
        502,
        "INVALID_RESPONSE",
      );
    }

    let payload: unknown;

    try {
      payload = await response.json();
    } catch (error) {
      if (requestSignal.aborted) {
        throw error;
      }

      throw new ApiError(
        "The API returned an invalid response.",
        502,
        "INVALID_JSON",
      );
    }

    const result = schema.safeParse(payload);

    if (!result.success) {
      throw new ApiError(
        "The API response did not match its contract.",
        502,
        "INVALID_RESPONSE",
      );
    }

    return result.data;
  } catch (error) {
    if (signal?.aborted) {
      throw new ApiError("The request was cancelled.", 499, "REQUEST_CANCELLED");
    }

    if (timeoutSignal.aborted) {
      throw new ApiError("The request timed out.", 504, "REQUEST_TIMEOUT");
    }

    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof TypeError) {
      throw new ApiError("Unable to connect to the API.", 503, "NETWORK_ERROR");
    }

    throw error;
  }
}
