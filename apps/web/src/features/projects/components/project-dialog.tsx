"use client";

import { useRef, useState, type RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api/errors";

import { projectKeys } from "../api/project.keys";
import { useProjectMutations } from "../hooks/use-project-mutations";
import type {
  CreateProjectInput,
  Project,
  UpdateProjectInput,
} from "../schemas/project.schema";
import { ProjectForm } from "./project-form";

type ProjectDialogProps = {
  open: boolean;
  sessionId: number;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  project?: Project;
  returnFocusRef: RefObject<HTMLElement | null>;
  fallbackFocusRef: RefObject<HTMLElement | null>;
};

function getSaveError(error: unknown): {
  message: string;
  uncertain: boolean;
} {
  if (error instanceof ApiError) {
    if (
      error.status >= 500 ||
      error.status === 408 ||
      error.status === 499 ||
      error.code === "REQUEST_TIMEOUT" ||
      error.code === "NETWORK_ERROR"
    ) {
      return {
        message:
          "The save could not be confirmed. The server may have completed it. Refresh the project list and verify the outcome before opening a new submission.",
        uncertain: true,
      };
    }

    if (error.status === 404) {
      return { message: "This project no longer exists.", uncertain: false };
    }
  }

  return {
    message: "Unable to save the project. Your entries are still available.",
    uncertain: false,
  };
}

export function ProjectDialog({
  open,
  sessionId,
  onOpenChange,
  mode,
  project,
  returnFocusRef,
  fallbackFocusRef,
}: ProjectDialogProps) {
  const mutations = useProjectMutations();
  const queryClient = useQueryClient();
  const submissionLock = useRef(false);
  const [failure, setFailure] = useState<{
    sessionId: number;
    message: string;
    uncertain: boolean;
  } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const serverError = failure?.sessionId === sessionId ? failure.message : null;
  const uncertainOutcome =
    failure?.sessionId === sessionId && failure.uncertain;
  const pending = mutations.create.isPending || mutations.update.isPending;

  async function handleSubmit(input: CreateProjectInput) {
    if (submissionLock.current || pending || uncertainOutcome || refreshing) {
      return;
    }
    submissionLock.current = true;
    setFailure(null);

    try {
      if (mode === "create") {
        await mutations.create.mutateAsync(input);
        toast.success("Project created.");
      } else if (project) {
        const changes: UpdateProjectInput = {};

        if (input.name !== project.name) {
          changes.name = input.name;
        }

        if ((input.description ?? "") !== project.description) {
          changes.description = input.description ?? "";
        }

        if (input.status !== project.status) {
          changes.status = input.status;
        }

        if (Object.keys(changes).length === 0) {
          return;
        }

        await mutations.update.mutateAsync({
          id: project.id,
          input: changes,
        });
        toast.success("Project updated.");
      }

      onOpenChange(false);
    } catch (error) {
      const failure = getSaveError(error);
      setFailure({ sessionId, ...failure });
      toast.error(failure.message);
    } finally {
      submissionLock.current = false;
    }
  }

  async function refreshProjects() {
    if (refreshing) {
      return;
    }

    setRefreshing(true);

    try {
      const invalidations = [
        queryClient.invalidateQueries(
          { queryKey: projectKeys.lists() },
          { throwOnError: true },
        ),
      ];

      if (project) {
        invalidations.push(
          queryClient.invalidateQueries(
            { queryKey: projectKeys.detail(project.id) },
            { throwOnError: true },
          ),
        );
      }

      await Promise.all(invalidations);

      setFailure({
        sessionId,
        message:
          "Refresh requested. Close this dialog and check the relevant project records before opening a new submission.",
        uncertain: true,
      });

      toast.info("Check the project list before submitting again.");
    } catch {
      setFailure({
        sessionId,
        message:
          "Could not refresh project data. Try again before resubmitting.",
        uncertain: true,
      });

      toast.error("Could not refresh project data.");
    } finally {
      setRefreshing(false);
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (pending && !nextOpen) {
      return;
    }

    if (nextOpen) {
      setFailure(null);
    }

    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusRef.current;
          (target?.isConnected ? target : fallbackFocusRef.current)?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create project" : "Edit project"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a project to the EMPIRE workspace."
              : `Update ${project?.name ?? "this project"}.`}
          </DialogDescription>
        </DialogHeader>
        <ProjectForm
          key={`${sessionId}:${mode}:${project?.id ?? "new"}:${open ? "open" : "closed"}`}
          mode={mode}
          project={project}
          pending={pending}
          serverError={serverError}
          uncertainOutcome={uncertainOutcome}
          refreshing={refreshing}
          onRefresh={() => void refreshProjects()}
          onSubmit={handleSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
