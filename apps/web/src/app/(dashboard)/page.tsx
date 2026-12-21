import { Suspense } from "react";
import { connection } from "next/server";
import { Database, Layers3, Server } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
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
    <div role="status" aria-live="polite">
      <Card>
        <CardContent className="space-y-2 py-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-56" />
          <span className="sr-only">Checking Express API status...</span>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Welcome to EMPIRE"
        description="Manage projects, people, resources and intelligent workflows from one workspace."
      />

      <Suspense fallback={<ApiStatusFallback />}>
        <ApiStatusSection />
      </Suspense>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Application architecture</h2>

        <div className="grid gap-4 md:grid-cols-3">
          {technologies.map(({ name, technology, description, icon: Icon }) => (
            <Card key={name}>
              <CardContent className="space-y-3 py-6">
                <Icon className="size-6 text-primary" aria-hidden="true" />

                <p className="text-sm text-muted-foreground">{name}</p>

                <h3 className="font-semibold">{technology}</h3>

                <p className="text-sm text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
