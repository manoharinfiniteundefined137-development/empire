import { Suspense } from "react";
import type { Metadata } from "next";

import { ProjectList } from "@/features/projects/components/project-list";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" aria-label="Loading projects">
          <Skeleton className="mb-5 h-16 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      }
    >
      <ProjectList />
    </Suspense>
  );
}
