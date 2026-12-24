"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createProject,
  deleteProject,
  updateProject,
} from "../api/projects.api";
import { projectKeys } from "../api/project.keys";
import type { UpdateProjectInput } from "../schemas/project.schema";

export function useProjectMutations() {
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: createProject,
    retry: false,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: UpdateProjectInput;
    }) => updateProject(id, input),
    retry: false,
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
        queryClient.invalidateQueries({
          queryKey: projectKeys.detail(result.data.id),
        }),
      ]);
    },
  });

  const remove = useMutation({
    mutationFn: deleteProject,
    retry: false,
    onSuccess: async (_result, id) => {
      queryClient.removeQueries({ queryKey: projectKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
    },
  });

  return { create, update, remove };
}
