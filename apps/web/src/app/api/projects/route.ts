import { NextRequest } from "next/server";

import {
  createProjectSchema,
  projectQuerySchema,
  projectResponseSchema,
  projectsResponseSchema,
} from "@/features/projects/schemas/project.schema";
import {
  apiErrorResponse,
  parseProjectJsonBody,
  projectErrorResponse,
  proxyProjectRequest,
  verifySameOriginMutation,
} from "@/lib/api/server-response";

export async function GET(request: NextRequest) {
  const entries = Array.from(request.nextUrl.searchParams.entries());
  const names = new Set<string>();

  for (const [name] of entries) {
    if (names.has(name)) {
      return projectErrorResponse(400, "Project query parameters must be unique.");
    }

    names.add(name);
  }

  const parsedQuery = projectQuerySchema.safeParse(
    Object.fromEntries(entries),
  );

  if (!parsedQuery.success) {
    return projectErrorResponse(400, "Project query parameters are invalid.");
  }

  const query = new URLSearchParams({
    page: String(parsedQuery.data.page),
    limit: String(parsedQuery.data.limit),
  });

  if (parsedQuery.data.search) {
    query.set("search", parsedQuery.data.search);
  }

  if (parsedQuery.data.status) {
    query.set("status", parsedQuery.data.status);
  }

  return proxyProjectRequest(request, {
    method: "GET",
    path: `/api/v1/projects?${query.toString()}`,
    expectedStatus: 200,
    schema: projectsResponseSchema,
  });
}

export async function POST(request: NextRequest) {
  const origin = verifySameOriginMutation(request);

  if (!origin.success) {
    return origin.response;
  }

  const parsedBody = await parseProjectJsonBody(request, createProjectSchema);

  if (!parsedBody.success) {
    return parsedBody.response;
  }

  try {
    return await proxyProjectRequest(request, {
      method: "POST",
      path: "/api/v1/projects",
      expectedStatus: 201,
      schema: projectResponseSchema,
      body: JSON.stringify(parsedBody.data),
      location: (response) =>
        new URL(`/api/projects/${response.data.id}`, origin.origin).toString(),
    });
  } catch (error) {
    return apiErrorResponse(error, request.signal);
  }
}
