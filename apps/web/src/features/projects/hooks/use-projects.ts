"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getProjects, type ProjectFilters } from "../api/projects.api";

import { projectKeys } from "../api/project.keys";

import { projectIdSchema } from "../schemas/project.schema";

import { getProject } from "../api/projects.api";

export function useProjects(filters: ProjectFilters, enabled = true) {
  return useQuery({
    queryKey: projectKeys.list(filters),

    queryFn: ({ signal }) => getProjects(filters, signal),

    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useProject(id: string, enabled = true) {
  const validId = projectIdSchema.safeParse(id).success;

  return useQuery({
    queryKey: projectKeys.detail(id),
    queryFn: ({ signal }) => getProject(id, signal),
    enabled: enabled && validId,
  });
}
