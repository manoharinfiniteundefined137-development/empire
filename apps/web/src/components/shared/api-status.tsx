import { CheckCircle2, CircleAlert } from "lucide-react";

import type { ApiHealth } from "@/lib/api/health";

type ApiStatusProps = {
  health: ApiHealth;
};

export function ApiStatus({ health }: ApiStatusProps) {
  const isHealthy = health.status === "healthy";

  const Icon = isHealthy ? CheckCircle2 : CircleAlert;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={`rounded-lg p-3 ${
            isHealthy
              ? "bg-emerald-50 text-emerald-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">Backend API</h2>

          <p className="text-sm text-slate-500">{health.message}</p>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            isHealthy
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {isHealthy ? "Operational" : "Unavailable"}
        </span>
      </div>
    </section>
  );
}
