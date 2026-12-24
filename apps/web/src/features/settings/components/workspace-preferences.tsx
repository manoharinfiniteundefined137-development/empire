"use client";

import { useWorkspaceStore } from "@/components/providers/workspace-provider";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function WorkspacePreferences() {
  const sidebarCollapsed = useWorkspaceStore((state) => state.sidebarCollapsed);

  const tableDensity = useWorkspaceStore((state) => state.tableDensity);

  const setSidebarCollapsed = useWorkspaceStore(
    (state) => state.setSidebarCollapsed,
  );

  const setTableDensity = useWorkspaceStore((state) => state.setTableDensity);

  const resetPreferences = useWorkspaceStore((state) => state.resetPreferences);

  const isDefault = !sidebarCollapsed && tableDensity === "comfortable";

  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Navigation</CardTitle>

          <CardDescription>
            Choose how the desktop workspace sidebar appears.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">
              Desktop sidebar
            </legend>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
              <input
                type="radio"
                name="workspace-sidebar"
                checked={!sidebarCollapsed}
                onChange={() => setSidebarCollapsed(false)}
                className="size-4 accent-primary"
              />

              <span className="text-sm">Expanded sidebar</span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
              <input
                type="radio"
                name="workspace-sidebar"
                checked={sidebarCollapsed}
                onChange={() => setSidebarCollapsed(true)}
                className="size-4 accent-primary"
              />

              <span className="text-sm">Collapsed sidebar</span>
            </label>
          </fieldset>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data tables</CardTitle>

          <CardDescription>
            Customize the spacing of your project data table.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">Table density</legend>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
              <input
                type="radio"
                name="workspace-table-density"
                checked={tableDensity === "comfortable"}
                onChange={() => setTableDensity("comfortable")}
                className="size-4 accent-primary"
              />

              <div>
                <p className="text-sm font-medium">Comfortable</p>

                <p className="text-sm text-muted-foreground">
                  Additional space between table records.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
              <input
                type="radio"
                name="workspace-table-density"
                checked={tableDensity === "compact"}
                onChange={() => setTableDensity("compact")}
                className="size-4 accent-primary"
              />

              <div>
                <p className="text-sm font-medium">Compact</p>

                <p className="text-sm text-muted-foreground">
                  Reduce row spacing to display more information.
                </p>
              </div>
            </label>
          </fieldset>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reset preferences</CardTitle>

          <CardDescription>
            Restore the default sidebar and table options. Only workspace
            preferences are affected.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-start gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isDefault}
            onClick={resetPreferences}
          >
            Reset workspace preferences
          </Button>

          <p className="text-xs text-muted-foreground">
            Preferences apply immediately and are saved in this browser when
            storage is available.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
