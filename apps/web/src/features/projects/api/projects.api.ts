import { apiRequest } from "@/lib/api/client";

import {
  projectsResponseSchema,
  type ProjectStatus,
} from "../schemas/project.schema";

export type ProjectFilters = {
  page: number;
  limit: number;
  search?: string;
  status?: ProjectStatus;
};

export function getProjects(filters: ProjectFilters, signal?: AbortSignal) {
  const params = new URLSearchParams({
    page: String(filters.page),
    limit: String(filters.limit),
  });

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  return apiRequest(
    `/api/projects?${params.toString()}`,
    projectsResponseSchema,
    {
      method: "GET",
      signal,
      timeoutMs: 8000,
      cache: "no-store",
    },
  );
}
