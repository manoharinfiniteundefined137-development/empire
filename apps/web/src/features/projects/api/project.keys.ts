import type { ProjectFilters } from "./projects.api";

export const projectKeys = {
  all: ["projects"] as const,

  lists: () => [...projectKeys.all, "list"] as const,

  list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,

  details: () => [...projectKeys.all, "detail"] as const,

  detail: (id: string) => [...projectKeys.details(), id] as const,
};
