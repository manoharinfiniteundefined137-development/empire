"use client";

import { useRef, useState, type RefObject } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ApiError } from "@/lib/api/errors";

import { useProjectMutations } from "../hooks/use-project-mutations";
import type { Project } from "../schemas/project.schema";

type DeleteProjectDialogProps = {
  open: boolean;
  sessionId: number;
  project: Project | null;
  onOpenChange: (open: boolean) => void;
  onDeleted: (project: Project) => void;
  focusTargetRef: RefObject<HTMLElement | null>;
  returnFocusRef: RefObject<HTMLElement | null>;
};

function getDeleteError(error: unknown): string {
  if (error instanceof ApiError && error.status === 404) {
    return "This project no longer exists. Refresh the list and try again.";
  }

  if (
    error instanceof ApiError &&
    (error.code === "REQUEST_TIMEOUT" ||
      error.code === "NETWORK_ERROR" ||
      error.status === 504)
  ) {
    return "The deletion could not be confirmed. Refresh the project list before trying again.";
  }

  return "Unable to delete this project. The project is still shown until the request succeeds.";
}

export function DeleteProjectDialog({
  open,
  sessionId,
  project,
  onOpenChange,
  onDeleted,
  focusTargetRef,
  returnFocusRef,
}: DeleteProjectDialogProps) {
  const mutation = useProjectMutations().remove;
  const [failure, setFailure] = useState<{
    sessionId: number;
    message: string;
  } | null>(null);
  const restoreListFocus = useRef(false);
  const errorMessage =
    open && failure?.sessionId === sessionId ? failure.message : null;

  async function confirmDelete() {
    if (!project || mutation.isPending) {
      return;
    }

    setFailure(null);

    try {
      await mutation.mutateAsync(project.id);
      restoreListFocus.current = true;
      toast.success(`${project.name} was deleted.`);
      onDeleted(project);
      onOpenChange(false);
    } catch (error) {
      const message = getDeleteError(error);
      setFailure({ sessionId, message });
      toast.error(message);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        onEscapeKeyDown={(event) => {
          if (mutation.isPending) {
            event.preventDefault();
          }
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = restoreListFocus.current
            ? focusTargetRef.current
            : returnFocusRef.current;
          const fallback = restoreListFocus.current
            ? null
            : focusTargetRef.current;
          (target?.isConnected ? target : fallback)?.focus();
          restoreListFocus.current = false;
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Delete project?</AlertDialogTitle>
          <AlertDialogDescription>
            {project
              ? `This will permanently delete “${project.name}”. This action cannot be undone.`
              : "Select a project to delete."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {errorMessage && (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={!project || mutation.isPending}
            onClick={() => void confirmDelete()}
          >
            {mutation.isPending ? "Deleting…" : "Delete project"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
