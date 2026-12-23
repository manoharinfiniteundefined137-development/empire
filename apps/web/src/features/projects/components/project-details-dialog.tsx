"use client";

import type { RefObject } from "react";
import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useProject } from "@/features/projects/hooks/use-projects";

type ProjectDetailsDialogProps = {
  open: boolean;
  projectId: string | null;
  onOpenChange: (open: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
  fallbackFocusRef: RefObject<HTMLElement | null>;
};

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export function ProjectDetailsDialog({
  open,
  projectId,
  onOpenChange,
  returnFocusRef,
  fallbackFocusRef,
}: ProjectDetailsDialogProps) {
  const query = useProject(projectId ?? "", open && projectId !== null);
  const project = query.data?.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusRef.current;
          (target?.isConnected ? target : fallbackFocusRef.current)?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Project details</DialogTitle>
          <DialogDescription>
            Current project information from the EMPIRE API.
          </DialogDescription>
        </DialogHeader>

        {query.isPending && (
          <div role="status" className="py-8 text-sm text-muted-foreground">
            Loading project details…
          </div>
        )}

        {query.isError && (
          <div className="space-y-3 rounded-md border border-destructive/40 p-4">
            <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              Unable to load project details.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              Try again
            </Button>
          </div>
        )}

        {project && (
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="text-sm font-medium">Name</dt>
              <dd className="break-words text-sm text-muted-foreground">
                {project.name}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium">Status</dt>
              <dd className="text-sm capitalize text-muted-foreground">
                {project.status}
              </dd>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <dt className="text-sm font-medium">Description</dt>
              <dd className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                {project.description || "No description provided."}
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium">Created</dt>
              <dd className="text-sm text-muted-foreground">
                <time dateTime={project.createdAt}>
                  {dateFormatter.format(new Date(project.createdAt))}
                </time>
              </dd>
            </div>
            <div className="space-y-1">
              <dt className="text-sm font-medium">Last updated</dt>
              <dd className="text-sm text-muted-foreground">
                <time dateTime={project.updatedAt}>
                  {dateFormatter.format(new Date(project.updatedAt))}
                </time>
              </dd>
            </div>
          </dl>
        )}
      </DialogContent>
    </Dialog>
  );
}
