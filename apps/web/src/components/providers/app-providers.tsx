"use client";

import type { ReactNode } from "react";

import { ThemeProvider } from "./theme-provider";
import { QueryProvider } from "./query-provider";
import { WorkspaceProvider } from "./workspace-provider";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryProvider>
        <WorkspaceProvider>
          <TooltipProvider>
            {children}

            <Toaster position="top-right" richColors closeButton />
          </TooltipProvider>
        </WorkspaceProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}
