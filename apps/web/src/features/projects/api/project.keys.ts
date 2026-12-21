import type { ProjectFilters } from "./projects.api";

export const projectKeys = {
  all: ["projects"] as const,

  lists: () => [...projectKeys.all, "list"] as const,

  list: (filters: ProjectFilters) => [...projectKeys.lists(), filters] as const,

  detail: (id: string) => [...projectKeys.all, "detail", id] as const,
};
