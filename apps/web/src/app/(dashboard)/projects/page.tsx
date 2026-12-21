import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";

import { ProjectList } from "@/features/projects/components/project-list";

export const metadata: Metadata = {
  title: "Projects",
};

export default function ProjectsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Projects"
        description="View project records from the EMPIRE enterprise workspace."
      />

      <ProjectList />
    </div>
  );
}
