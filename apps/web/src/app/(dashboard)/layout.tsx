import type { ReactNode } from "react";

import Link from "next/link";

import { Layers3 } from "lucide-react";

import { appConfig } from "@/config/app";

import { Button } from "@/components/ui/button";

import { ThemeToggle } from "@/components/shared/theme-toggle";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-lg bg-primary p-2 text-primary-foreground">
              <Layers3 className="size-6" aria-hidden="true" />
            </div>

            <div>
              <p className="text-lg font-bold tracking-wider">
                {appConfig.name}
              </p>

              <p className="hidden text-xs text-muted-foreground sm:block">
                Enterprise Workspace
              </p>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/design-system">Components</Link>
            </Button>

            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
