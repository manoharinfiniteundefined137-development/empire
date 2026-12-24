"use client";

import { useState, type ReactNode } from "react";
import { Menu } from "lucide-react";

import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

import { Button } from "@/components/ui/button";
import { useWorkspaceStore } from "@/components/providers/workspace-provider";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const collapsed = useWorkspaceStore((state) => state.sidebarCollapsed);

  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground shadow transition-transform focus:translate-y-0 focus-visible:outline-none"
      >
        Skip to main content
      </a>

      <aside
        id="desktop-sidebar"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r md:block",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <AppSidebar collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          collapsed={collapsed}
          onToggleSidebar={toggleSidebar}
          mobileNavigation={
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>

              <SheetContent side="left" className="w-72 gap-0 p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Workspace navigation</SheetTitle>

                  <SheetDescription>
                    Navigate between EMPIRE modules.
                  </SheetDescription>
                </SheetHeader>

                <AppSidebar onNavigate={() => setMobileOpen(false)} />
              </SheetContent>
            </Sheet>
          }
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
