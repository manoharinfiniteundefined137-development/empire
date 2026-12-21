import { CheckCircle2, CircleAlert } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { StatusBadge } from "@/components/shared/status-badge";

import type { ApiHealth } from "@/lib/api/health";

import { cn } from "@/lib/utils";

type ApiStatusProps = {
  health: ApiHealth;
};

export function ApiStatus({ health }: ApiStatusProps) {
  const isHealthy = health.status === "healthy";

  const Icon = isHealthy ? CheckCircle2 : CircleAlert;

  return (
    <Card>
      <CardContent className="space-y-5 py-6">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "rounded-lg p-3",
              isHealthy
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </div>

          <div>
            <h2 className="font-semibold">Backend API</h2>

            <p className="text-sm text-muted-foreground">{health.message}</p>
          </div>
        </div>

        <div className="border-t pt-4">
          <StatusBadge
            label={isHealthy ? "Operational" : "Unavailable"}
            tone={isHealthy ? "success" : "warning"}
          />
        </div>
      </CardContent>
    </Card>
  );
}
