import { z } from "zod";

import { ApiError } from "./errors";

type ApiRequestOptions = RequestInit & {
  timeoutMs?: number;
};

export async function apiRequest<T>(
  url: string,
  schema: z.ZodType<T>,
  options: ApiRequestOptions = {},
): Promise<T> {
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

    if (!response.ok) {
      throw new ApiError(
        "The API request could not be completed.",
        response.status,
        "HTTP_ERROR",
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
      throw error;
    }

    if (timeoutSignal.aborted) {
      throw new ApiError("The request timed out.", 504, "REQUEST_TIMEOUT");
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Unable to connect to the API.", 503, "NETWORK_ERROR");
  }
}
