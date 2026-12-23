import { apiRequest } from "@/lib/api/client";

import {
  createProjectSchema,
  projectIdSchema,
  projectQuerySchema,
  projectResponseSchema,
  projectsResponseSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type ProjectQuery,
  type UpdateProjectInput,
} from "../schemas/project.schema";

export type ProjectFilters = Pick<ProjectQuery, "page" | "limit"> &
  Partial<Pick<ProjectQuery, "search" | "status">>;

export function getProjects(filters: ProjectFilters, signal?: AbortSignal) {
  const parsedFilters = projectQuerySchema.parse(filters);
  const params = new URLSearchParams({
    page: String(parsedFilters.page),
    limit: String(parsedFilters.limit),
  });

  if (parsedFilters.search) {
    params.set("search", parsedFilters.search);
  }

  if (parsedFilters.status) {
    params.set("status", parsedFilters.status);
  }

  return apiRequest(`/api/projects?${params.toString()}`, projectsResponseSchema, {
    method: "GET",
    signal,
    timeoutMs: 8000,
    cache: "no-store",
  });
}

export function getProject(id: string, signal?: AbortSignal) {
  const projectId = projectIdSchema.parse(id);

  return apiRequest(
    `/api/projects/${projectId}`,
    projectResponseSchema,
    {
      method: "GET",
      signal,
      timeoutMs: 8000,
      cache: "no-store",
    },
  );
}

export function createProject(input: CreateProjectInput) {
  const projectInput = createProjectSchema.parse(input);

  return apiRequest("/api/projects", projectResponseSchema, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(projectInput),
    timeoutMs: 10_000,
  });
}

export function updateProject(id: string, input: UpdateProjectInput) {
  const projectId = projectIdSchema.parse(id);
  const projectInput = updateProjectSchema.parse(input);

  return apiRequest(
    `/api/projects/${projectId}`,
    projectResponseSchema,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectInput),
      timeoutMs: 10_000,
    },
  );
}

export function deleteProject(id: string) {
  const projectId = projectIdSchema.parse(id);

  return apiRequest(`/api/projects/${projectId}`, undefined, {
    method: "DELETE",
    timeoutMs: 10_000,
  });
}
