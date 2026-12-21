"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getProjects, type ProjectFilters } from "../api/projects.api";

import { projectKeys } from "../api/project.keys";

export function useProjects(filters: ProjectFilters) {
  return useQuery({
    queryKey: projectKeys.list(filters),

    queryFn: ({ signal }) => getProjects(filters, signal),

    placeholderData: keepPreviousData,
  });
}
