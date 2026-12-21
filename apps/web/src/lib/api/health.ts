export type ApiHealth = {
  status: "healthy" | "unavailable";
  message: string;
};

export async function getApiHealth(): Promise<ApiHealth> {
  try {
    const baseUrl = process.env.API_BASE_URL;

    if (!baseUrl) {
      throw new Error("API_BASE_URL is not configured");
    }

    const response = await fetch(new URL("/health", baseUrl), {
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
