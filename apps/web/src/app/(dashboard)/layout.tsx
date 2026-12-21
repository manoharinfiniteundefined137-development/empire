import type { ReactNode } from "react";

import { Layers3 } from "lucide-react";

import { appConfig } from "@/config/app";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-6">
          <div className="rounded-lg bg-indigo-600 p-2 text-white">
            <Layers3 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div>
            <p className="text-lg font-bold tracking-wider">{appConfig.name}</p>

            <p className="text-xs text-slate-500">Enterprise Workspace</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
