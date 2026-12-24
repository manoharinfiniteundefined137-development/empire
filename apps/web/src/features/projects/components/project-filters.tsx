"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  projectStatusSchema,
  type ProjectStatus,
} from "../schemas/project.schema";
import type { ProjectFilters as ProjectFilterValues } from "../api/projects.api";

type ProjectFiltersProps = {
  filters: ProjectFilterValues;
  draftSearch: string;
  searchError: string | null;
  hasFilters: boolean;
  onDraftSearchChange: (value: string) => void;
  onSubmitSearch: () => void;
  onStatusChange: (status: ProjectStatus | undefined) => void;
  onReset: () => void;
};

const statusOptions: Array<{ value: ProjectStatus; label: string }> = [
  { value: "planned", label: "Planned" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

export function ProjectFilters({
  filters,
  draftSearch,
  searchError,
  hasFilters,
  onDraftSearchChange,
  onSubmitSearch,
  onStatusChange,
  onReset,
}: ProjectFiltersProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end">
      <form
        className="flex min-w-0 flex-1 items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmitSearch();
        }}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <label htmlFor="project-search" className="text-sm font-medium">
            Search projects
          </label>
          <Input
            id="project-search"
            type="search"
            maxLength={100}
            value={draftSearch}
            aria-invalid={Boolean(searchError)}
            aria-describedby={searchError ? "project-search-error" : undefined}
            placeholder="Search name or description"
            onChange={(event) => onDraftSearchChange(event.target.value)}
          />
          {searchError && (
            <p id="project-search-error" className="text-sm text-destructive">
              {searchError}
            </p>
          )}
        </div>
        <Button type="submit" variant="outline" aria-label="Apply project search">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1.5">
          <label htmlFor="project-status-filter" className="text-sm font-medium">
            Status
          </label>
          <Select
            value={filters.status ?? "all"}
            onValueChange={(value) => {
              if (value === "all") {
                onStatusChange(undefined);
                return;
              }

              const status = projectStatusSchema.safeParse(value);

              if (status.success) {
                onStatusChange(status.data);
              }
            }}
          >
            <SelectTrigger id="project-status-filter" className="w-full sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={onReset}
          disabled={!hasFilters && filters.page === 1 && filters.limit === 10}
        >
          <X className="size-4" aria-hidden="true" />
          Clear
        </Button>
      </div>
    </div>
  );
}
