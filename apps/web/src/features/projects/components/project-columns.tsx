"use client";

import { useRef } from "react";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { Project, ProjectStatus } from "../schemas/project.schema";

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

export type ProjectColumnActions = {
  disabled: boolean;
  onView: (project: Project, trigger: HTMLButtonElement | null) => void;
  onEdit: (project: Project, trigger: HTMLButtonElement | null) => void;
  onDelete: (project: Project, trigger: HTMLButtonElement | null) => void;
};

export function createProjectColumns(
  actions: ProjectColumnActions,
): ColumnDef<Project>[] {
  return [
    {
      accessorKey: "name",
      header: "Project",
      cell: ({ row }) => (
        <div className="min-w-52 max-w-sm space-y-1">
          <p className="font-medium text-foreground">{row.original.name}</p>
          <p className="line-clamp-2 whitespace-normal text-xs text-muted-foreground">
            {row.original.description || "No description provided."}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge
          label={row.original.status}
          tone={statusTones[row.original.status]}
          className="capitalize"
        />
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <time
          className="text-xs text-muted-foreground"
          dateTime={row.original.createdAt}
        >
          {dateFormatter.format(new Date(row.original.createdAt))}
        </time>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Last updated",
      cell: ({ row }) => (
        <time
          className="text-xs text-muted-foreground"
          dateTime={row.original.updatedAt}
        >
          {dateFormatter.format(new Date(row.original.updatedAt))}
        </time>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        return <ProjectRowActions project={row.original} actions={actions} />;
      },
    },
  ];
}

function ProjectRowActions({
  project,
  actions,
}: {
  project: Project;
  actions: ProjectColumnActions;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Actions for ${project.name}`}
          disabled={actions.disabled}
        >
          <MoreHorizontal aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          disabled={actions.disabled}
          onSelect={() => actions.onView(project, triggerRef.current)}
        >
          <Eye aria-hidden="true" />
          View
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={actions.disabled}
          onSelect={() => actions.onEdit(project, triggerRef.current)}
        >
          <Pencil aria-hidden="true" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          disabled={actions.disabled}
          onSelect={() => actions.onDelete(project, triggerRef.current)}
        >
          <Trash2 aria-hidden="true" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
