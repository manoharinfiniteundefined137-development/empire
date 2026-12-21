import { Suspense } from "react";
import { connection } from "next/server";
import { Database, Layers3, Server } from "lucide-react";

import { ApiStatus } from "@/components/shared/api-status";
import { getApiHealth } from "@/lib/api/health";

const technologies = [
  {
    name: "Frontend",
    technology: "Next.js + React",
    description: "Enterprise user interface and application routing",
    icon: Layers3,
  },
  {
    name: "Backend",
    technology: "Express.js + TypeScript",
    description: "REST APIs and business logic",
    icon: Server,
  },
  {
    name: "Database",
    technology: "PostgreSQL",
    description: "Persistent application data",
    icon: Database,
  },
];

async function ApiStatusSection() {
  await connection();
  const health = await getApiHealth();

  return <ApiStatus health={health} />;
}

function ApiStatusFallback() {
  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm"
      role="status"
      aria-live="polite"
    >
      Checking Express API status...
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section>
        <p className="mb-2 text-sm font-medium text-indigo-600">
          WORKSPACE OVERVIEW
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome to EMPIRE
        </h1>

        <p className="mt-2 text-slate-600">
          Manage projects, people, resources and intelligent workflows from one
          workspace.
        </p>
      </section>

      <Suspense fallback={<ApiStatusFallback />}>
        <ApiStatusSection />
      </Suspense>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Application architecture
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {technologies.map(({ name, technology, description, icon: Icon }) => (
            <article
              key={name}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <Icon
                className="mb-4 h-6 w-6 text-indigo-600"
                aria-hidden="true"
              />

              <p className="text-sm text-slate-500">{name}</p>

              <h3 className="mt-1 font-semibold text-slate-900">
                {technology}
              </h3>

              <p className="mt-2 text-sm text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
