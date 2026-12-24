"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { createProjectSchema } from "../schemas/project.schema";
import type { CreateProjectInput, Project } from "../schemas/project.schema";

type ProjectFormProps = {
  mode: "create" | "edit";
  project?: Project;
  pending: boolean;
  serverError: string | null;
  uncertainOutcome: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onSubmit: (input: CreateProjectInput) => Promise<void>;
};

export function ProjectForm({
  mode,
  project,
  pending,
  serverError,
  uncertainOutcome,
  refreshing,
  onRefresh,
  onSubmit,
}: ProjectFormProps) {
  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    mode: "onChange",
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
      status: project?.status ?? "planned",
    },
  });
  const values = useWatch({ control: form.control });
  const hasChanges =
    !project ||
    values.name?.trim() !== project.name ||
    values.description?.trim() !== project.description ||
    values.status !== project.status;
  const nameError = form.formState.errors.name?.message;
  const descriptionError = form.formState.errors.description?.message;
  const statusError = form.formState.errors.status?.message;

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="space-y-2">
        <Label htmlFor="project-name">Project name</Label>
        <Input
          id="project-name"
          autoFocus
          required
          disabled={pending}
          maxLength={100}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "project-name-error" : undefined}
          {...form.register("name")}
        />
        {nameError && (
          <p id="project-name-error" className="text-sm text-destructive">
            {nameError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-description">Description</Label>
        <Textarea
          id="project-description"
          rows={4}
          disabled={pending}
          maxLength={2000}
          aria-invalid={Boolean(descriptionError)}
          aria-describedby={
            descriptionError ? "project-description-error" : undefined
          }
          {...form.register("description")}
        />
        {descriptionError && (
          <p
            id="project-description-error"
            className="text-sm text-destructive"
          >
            {descriptionError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="project-status">Status</Label>
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <Select
              value={field.value ?? "planned"}
              onValueChange={field.onChange}
              disabled={pending}
            >
              <SelectTrigger
                id="project-status"
                aria-invalid={Boolean(statusError)}
                aria-describedby={
                  statusError ? "project-status-error" : undefined
                }
                onBlur={field.onBlur}
                ref={field.ref}
              >
                <SelectValue placeholder="Choose a status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          )}
        />
        {statusError && (
          <p id="project-status-error" className="text-sm text-destructive">
            {statusError}
          </p>
        )}
      </div>

      {serverError && (
        <div
          className="space-y-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
          role="alert"
        >
          <p>{serverError}</p>
          {uncertainOutcome && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={onRefresh}
            >
              {refreshing
                ? "Refreshing projects…"
                : "Refresh projects before retrying"}
            </Button>
          )}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => form.reset()}
        >
          Reset
        </Button>
        <Button
          type="submit"
          disabled={
            pending ||
            refreshing ||
            uncertainOutcome ||
            (Boolean(project) && !hasChanges)
          }
        >
          {pending
            ? "Saving…"
            : mode === "create"
              ? "Create project"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
