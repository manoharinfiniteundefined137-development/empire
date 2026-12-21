import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/config/server-env";
import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

import {
  projectsResponseSchema,
  projectStatusSchema,
} from "@/features/projects/schemas/project.schema";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: projectStatusSchema.optional(),
});

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid project query parameters.",
      },
      { status: 400 },
    );
  }

  try {
    const { API_BASE_URL } = getServerEnv();

    const url = new URL("/api/v1/projects", API_BASE_URL);

    const { page, limit, search, status } = parsed.data;

    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(limit));

    if (search) {
      url.searchParams.set("search", search);
    }

    if (status) {
      url.searchParams.set("status", status);
    }

    const result = await apiRequest(url.toString(), projectsResponseSchema, {
      method: "GET",
      cache: "no-store",
      timeoutMs: 5000,
      signal: request.signal,
    });

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;

    const code = error instanceof ApiError ? error.code : "INTERNAL_ERROR";

    console.error("Projects API request failed", {
      status,
      code,
    });

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve projects.",
      },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
