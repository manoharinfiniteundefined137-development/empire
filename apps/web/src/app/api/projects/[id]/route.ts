import { NextRequest } from "next/server";

import {
  projectIdSchema,
  projectResponseSchema,
  updateProjectSchema,
} from "@/features/projects/schemas/project.schema";
import {
  parseProjectJsonBody,
  projectErrorResponse,
  proxyProjectRequest,
  verifySameOriginMutation,
} from "@/lib/api/server-response";

type ProjectRouteContext = {
  params: Promise<{ id: string }>;
};

async function getValidId(params: ProjectRouteContext["params"]) {
  const { id } = await params;
  const parsed = projectIdSchema.safeParse(id);

  return parsed.success ? parsed.data : null;
}

export async function GET(
  request: NextRequest,
  { params }: ProjectRouteContext,
) {
  const id = await getValidId(params);

  if (!id) {
    return projectErrorResponse(400, "The project ID is invalid.");
  }

  return proxyProjectRequest(request, {
    method: "GET",
    path: `/api/v1/projects/${id}`,
    expectedStatus: 200,
    schema: projectResponseSchema,
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: ProjectRouteContext,
) {
  const origin = verifySameOriginMutation(request);

  if (!origin.success) {
    return origin.response;
  }

  const id = await getValidId(params);

  if (!id) {
    return projectErrorResponse(400, "The project ID is invalid.");
  }

  const parsedBody = await parseProjectJsonBody(request, updateProjectSchema);

  if (!parsedBody.success) {
    return parsedBody.response;
  }

  return proxyProjectRequest(request, {
    method: "PATCH",
    path: `/api/v1/projects/${id}`,
    expectedStatus: 200,
    schema: projectResponseSchema,
    body: JSON.stringify(parsedBody.data),
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: ProjectRouteContext,
) {
  const origin = verifySameOriginMutation(request);

  if (!origin.success) {
    return origin.response;
  }

  const id = await getValidId(params);

  if (!id) {
    return projectErrorResponse(400, "The project ID is invalid.");
  }

  return proxyProjectRequest(request, {
    method: "DELETE",
    path: `/api/v1/projects/${id}`,
    expectedStatus: 204,
  });
}
