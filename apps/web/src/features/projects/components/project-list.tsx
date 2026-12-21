"use client";

import { RefreshCw, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { StatusBadge } from "@/components/shared/status-badge";

import { EmptyState } from "@/components/shared/empty-state";

import { LoadingState } from "@/components/shared/loading-state";

import { useProjects } from "../hooks/use-projects";

import type { ProjectStatus } from "../schemas/project.schema";

const statusTones = {
  planned: "info",
  active: "success",
  completed: "neutral",
  archived: "neutral",
} as const satisfies Record<ProjectStatus, "info" | "success" | "neutral">;

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export function ProjectList() {
  const query = useProjects({
    page: 1,
    limit: 10,
  });

  if (query.isPending) {
    return <LoadingState count={3} />;
  }

  if (query.isError && !query.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />

          <div role="alert">
            <h2 className="font-semibold">Unable to load projects</h2>

            <p className="text-sm text-muted-foreground">
              Check the API connection and try again.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const projects = query.data?.data ?? [];
  const pagination = query.data?.pagination;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {pagination?.totalRecords ?? 0} total projects
        </p>

        <Button
          variant="outline"
          disabled={query.isFetching}
          onClick={() => query.refetch()}
        >
          <RefreshCw
            className={query.isFetching ? "size-4 animate-spin" : "size-4"}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </div>

      {query.isRefetchError && (
        <p role="alert" className="text-sm text-destructive">
          Refresh failed. Previously loaded data is still displayed.
        </p>
      )}

      {projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Project records will appear here when available."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <CardTitle className="break-words">{project.name}</CardTitle>

                <StatusBadge
                  label={project.status}
                  tone={statusTones[project.status]}
                  className="w-fit capitalize"
                />
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="break-words text-sm text-muted-foreground">
                  {project.description || "No description provided."}
                </p>

                <p className="text-xs text-muted-foreground">
                  Updated:{" "}
                  <time dateTime={project.updatedAt}>
                    {dateFormatter.format(new Date(project.updatedAt))}
                  </time>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pagination && (
        <p className="text-xs text-muted-foreground">
          Showing {projects.length} of {pagination.totalRecords} projects
        </p>
      )}
    </section>
  );
}
