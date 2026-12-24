import type { Metadata } from "next";

import { PageHeader } from "@/components/shared/page-header";

import { WorkspacePreferences } from "@/features/settings/components/workspace-preferences";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace preferences"
        description="Customize your EMPIRE working environment."
      />

      <WorkspacePreferences />
    </div>
  );
}
