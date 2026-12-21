"use client";

import { useState } from "react";

import { toast } from "sonner";

import { Plus, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { PageHeader } from "@/components/shared/page-header";

import { StatusBadge } from "@/components/shared/status-badge";

import { EmptyState } from "@/components/shared/empty-state";

import { LoadingState } from "@/components/shared/loading-state";

export default function DesignSystemPage() {
  const [open, setOpen] = useState(false);
  const [projectName, setProjectName] = useState("");

  function handleSave() {
    const name = projectName.trim();

    if (!name) {
      toast.error("Enter a project name");
      return;
    }

    toast.success("Demo project submitted", {
      description: name,
    });

    setProjectName("");
    setOpen(false);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Design System"
        description="Reusable components and visual foundations for PROJECT EMPIRE."
      />

      <Card>
        <CardHeader>
          <CardTitle>Buttons</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-3">
          <Button>Primary</Button>

          <Button variant="secondary">Secondary</Button>

          <Button variant="outline">Outline</Button>

          <Button variant="ghost">Ghost</Button>

          <Button variant="destructive">Destructive</Button>

          <Button disabled>Disabled</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Status indicators</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-3">
          <StatusBadge label="Active" tone="success" />

          <StatusBadge label="Planned" tone="info" />

          <StatusBadge label="On hold" tone="warning" />

          <StatusBadge label="Failed" tone="danger" />

          <StatusBadge label="Completed" tone="neutral" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interactive components</CardTitle>
        </CardHeader>

        <CardContent className="flex flex-wrap items-center gap-3">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="size-4" />
                Create demo project
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create demo project</DialogTitle>

                <DialogDescription>
                  This demonstrates our dialog and input components. No database
                  records will be created.
                </DialogDescription>
              </DialogHeader>

              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSave();
                }}
              >
                <div className="space-y-2">
                  <Label htmlFor="demo-project-name">Project name</Label>

                  <Input
                    id="demo-project-name"
                    value={projectName}
                    onChange={(event) => setProjectName(event.target.value)}
                    placeholder="EMPIRE Demo"
                    maxLength={100}
                    required
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit">Save demo</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Open demo actions"
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start">
              <DropdownMenuItem
                onClick={() => toast.info("Edit action selected")}
              >
                Edit
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => toast.info("Duplicate action selected")}
              >
                Duplicate
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => toast.warning("Demo delete action selected")}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            onClick={() => toast.success("Operation successful")}
          >
            Success notification
          </Button>

          <Button
            variant="outline"
            onClick={() => toast.error("Operation failed")}
          >
            Error notification
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Empty state</h2>

        <EmptyState
          title="No projects yet"
          description="Create your first project to begin managing work."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" />
              Create project
            </Button>
          }
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Loading state</h2>

        <LoadingState count={3} />
      </section>
    </div>
  );
}
