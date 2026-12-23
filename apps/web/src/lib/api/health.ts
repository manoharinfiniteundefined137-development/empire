import { getServerEnv } from "@/config/server-env";

export type ApiHealth = {
  status: "healthy" | "unavailable";
  message: string;
};

export async function getApiHealth(): Promise<ApiHealth> {
  try {
    const { API_BASE_URL } = getServerEnv();

    const response = await fetch(new URL("/health", API_BASE_URL), {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Health request failed: ${response.status}`);
    }

    const data: unknown = await response.json();

    if (
      typeof data !== "object" ||
      data === null ||
      !("status" in data) ||
      data.status !== "healthy"
    ) {
      throw new Error("Unexpected API health response");
    }

    return {
      status: "healthy",
      message: "Express API is connected",
    };
  } catch {
    return {
      status: "unavailable",
      message: "Unable to connect to the Express API",
    };
  }
}
