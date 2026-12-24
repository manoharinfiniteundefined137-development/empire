"use client";

import { useMemo, useRef, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { AlertCircle, RefreshCw } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { useProjects } from "../hooks/use-projects";
import { useProjectFilters } from "../hooks/use-project-filters";
import type { Project } from "../schemas/project.schema";
import { DeleteProjectDialog } from "./delete-project-dialog";
import { ProjectDetailsDialog } from "./project-details-dialog";
import { ProjectDialog } from "./project-dialog";
import { ProjectFilters } from "./project-filters";
import { createProjectColumns } from "./project-columns";
import { useWorkspaceStore } from "@/components/providers/workspace-provider";

import { cn } from "@/lib/utils";

export function ProjectTable() {
  const tableDensity = useWorkspaceStore((state) => state.tableDensity);
  const projectFilters = useProjectFilters();
  const { filters, isValid } = projectFilters;
  const query = useProjects(filters, isValid);
  const response = query.data;
  const projects = response?.data ?? [];
  const pagination = response?.pagination;
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [dialogSession, setDialogSession] = useState(0);
  const listFocusRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const actionsDisabled = query.isPlaceholderData || query.isRefetchError;
  const columns = useMemo(
    () =>
      createProjectColumns({
        disabled: actionsDisabled,
        onView: (project, trigger) => {
          returnFocusRef.current = trigger;
          setSelectedProject(project);
          setDetailsOpen(true);
        },
        onEdit: (project, trigger) => {
          returnFocusRef.current = trigger;
          setSelectedProject(project);
          setDialogSession((session) => session + 1);
          setEditOpen(true);
        },
        onDelete: (project, trigger) => {
          returnFocusRef.current = trigger;
          setSelectedProject(project);
          setDialogSession((session) => session + 1);
          setDeleteOpen(true);
        },
      }),
    [actionsDisabled],
  );
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: projects,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (project) => project.id,
    manualPagination: true,
    pageCount: pagination?.totalPages ?? 0,
    state: {
      pagination: {
        pageIndex: filters.page - 1,
        pageSize: filters.limit,
      },
    },
  });

  const outOfRange =
    isValid &&
    pagination !== undefined &&
    !query.isPlaceholderData &&
    (pagination.totalRecords === 0
      ? filters.page > 1
      : filters.page > pagination.totalPages);

  function handleDeleted() {
    setDeleteOpen(false);

    if (!query.isPlaceholderData && projects.length === 1 && filters.page > 1) {
      projectFilters.setPage(filters.page - 1);
    }
  }

  const pageSizeOptions = [10, 25, 50, 100];

  return (
    <section
      ref={listFocusRef}
      tabIndex={-1}
      aria-label="Project management"
      className="min-w-0 space-y-5 outline-none"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader
          title="Projects"
          description="Manage project records in the EMPIRE workspace."
        />
        <Button
          type="button"
          onClick={(event) => {
            returnFocusRef.current = event.currentTarget;
            setSelectedProject(null);
            setDialogSession((session) => session + 1);
            setCreateOpen(true);
          }}
        >
          New project
        </Button>
      </div>

      <ProjectFilters
        filters={filters}
        draftSearch={projectFilters.draftSearch}
        searchError={projectFilters.searchError}
        hasFilters={projectFilters.hasFilters}
        onDraftSearchChange={projectFilters.setDraftSearch}
        onSubmitSearch={projectFilters.submitSearch}
        onStatusChange={projectFilters.setStatus}
        onReset={projectFilters.reset}
      />

      {!isValid && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p role="alert" className="text-sm text-destructive">
              The project URL contains invalid or unsupported filters.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={projectFilters.reset}
            >
              Reset project filters
            </Button>
          </CardContent>
        </Card>
      )}

      {isValid && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {query.isPlaceholderData
                ? "Showing previous results while the selected query loads."
                : `${pagination?.totalRecords ?? 0} total projects`}
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              <RefreshCw
                className={query.isFetching ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>

          {query.isPending && (
            <div
              role="status"
              aria-busy="true"
              aria-label="Loading projects"
              className="overflow-hidden rounded-lg border"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 border-b p-4 last:border-b-0"
                >
                  <Skeleton className="h-5 w-48 max-w-[40%]" />
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="ml-auto h-5 w-24" />
                </div>
              ))}
            </div>
          )}

          {query.isError && !response && (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                <AlertCircle
                  className="size-8 text-destructive"
                  aria-hidden="true"
                />
                <div role="alert">
                  <h2 className="font-semibold">Unable to load projects</h2>
                  <p className="text-sm text-muted-foreground">
                    Check the API connection and try again.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={query.isFetching}
                  onClick={() => void query.refetch()}
                >
                  Try again
                </Button>
              </CardContent>
            </Card>
          )}

          {query.isRefetchError && response && (
            <p role="alert" className="text-sm text-destructive">
              Refresh failed. Previously loaded results remain visible; retry
              before acting on stale data.
            </p>
          )}

          {query.isPlaceholderData && response && (
            <p role="status" className="text-sm text-muted-foreground">
              Actions are disabled until results for the selected filters load.
            </p>
          )}

          {outOfRange && pagination && (
            <Card>
              <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
                <p className="text-sm text-muted-foreground">
                  Page {filters.page} is outside the available results.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    projectFilters.setPage(Math.max(1, pagination.totalPages))
                  }
                >
                  Go to the last available page
                </Button>
              </CardContent>
            </Card>
          )}

          {response && !outOfRange && (
            <>
              {projects.length === 0 && query.isPlaceholderData ? (
                <p
                  role="status"
                  className="rounded-lg border p-6 text-center text-sm text-muted-foreground"
                >
                  Loading results for the selected filters…
                </p>
              ) : projects.length === 0 ? (
                <EmptyState
                  title={
                    projectFilters.hasFilters
                      ? "No matching projects"
                      : "No projects yet"
                  }
                  description={
                    projectFilters.hasFilters
                      ? "Try a different search or status, or clear the filters."
                      : "Create a project to begin managing work in EMPIRE."
                  }
                  action={
                    projectFilters.hasFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={projectFilters.reset}
                      >
                        Clear filters
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={(event) => {
                          returnFocusRef.current = event.currentTarget;
                          setSelectedProject(null);
                          setDialogSession((session) => session + 1);
                          setCreateOpen(true);
                        }}
                      >
                        New project
                      </Button>
                    )
                  }
                />
              ) : (
                <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
                  <Table
                    aria-label="Projects"
                    className={cn(
                      "min-w-[760px]",
                      tableDensity === "compact"
                        ? "[&_td]:py-1"
                        : "[&_td]:py-3",
                    )}
                  >
                    {" "}
                    <TableHeader>
                      {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <TableHead key={header.id}>
                              {header.isPlaceholder
                                ? null
                                : flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                            </TableHead>
                          ))}
                        </TableRow>
                      ))}
                    </TableHeader>
                    <TableBody>
                      {table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {projects.length > 0 && (
                <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-muted-foreground">
                    {query.isPlaceholderData
                      ? "Previous query results"
                      : `Page ${filters.page} of ${Math.max(1, pagination?.totalPages ?? 0)} · ${pagination?.totalRecords ?? 0} projects`}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="project-page-size"
                      className="text-sm text-muted-foreground"
                    >
                      Rows per page
                    </label>
                    <select
                      id="project-page-size"
                      className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={String(filters.limit)}
                      disabled={query.isPlaceholderData}
                      onChange={(event) =>
                        projectFilters.setPageSize(Number(event.target.value))
                      }
                    >
                      {!pageSizeOptions.includes(filters.limit) && (
                        <option value={filters.limit}>{filters.limit}</option>
                      )}
                      {pageSizeOptions.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={filters.page <= 1 || query.isPlaceholderData}
                      onClick={() => projectFilters.setPage(filters.page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        !pagination ||
                        filters.page >= pagination.totalPages ||
                        query.isPlaceholderData
                      }
                      onClick={() => projectFilters.setPage(filters.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      <ProjectDialog
        open={createOpen || editOpen}
        sessionId={dialogSession}
        onOpenChange={(open) => {
          if (!open) {
            setCreateOpen(false);
            setEditOpen(false);
          }
        }}
        mode={editOpen ? "edit" : "create"}
        project={selectedProject ?? undefined}
        returnFocusRef={returnFocusRef}
        fallbackFocusRef={listFocusRef}
      />
      <ProjectDetailsDialog
        open={detailsOpen}
        projectId={selectedProject?.id ?? null}
        onOpenChange={setDetailsOpen}
        returnFocusRef={returnFocusRef}
        fallbackFocusRef={listFocusRef}
      />
      <DeleteProjectDialog
        open={deleteOpen}
        sessionId={dialogSession}
        project={selectedProject}
        onOpenChange={setDeleteOpen}
        onDeleted={handleDeleted}
        focusTargetRef={listFocusRef}
        returnFocusRef={returnFocusRef}
      />
    </section>
  );
}
