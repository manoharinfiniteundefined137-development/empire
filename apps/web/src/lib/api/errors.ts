export type ApiErrorCode =
  | "HTTP_ERROR"
  | "INVALID_JSON"
  | "INVALID_RESPONSE"
  | "INTERNAL_ERROR"
  | "REQUEST_CANCELLED"
  | "REQUEST_TIMEOUT"
  | "NETWORK_ERROR";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: ApiErrorCode,
  ) {
    super(message);

    this.name = "ApiError";
  }
}
