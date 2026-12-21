"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3 } from "lucide-react";

import { navigationItems } from "@/config/navigation";
import { cn } from "@/lib/utils";

type AppSidebarProps = {
  collapsed?: boolean;
  onNavigate?: () => void;
};

export function AppSidebar({ collapsed = false, onNavigate }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-4">
        <Layers3 className="size-7 shrink-0" aria-hidden="true" />

        {!collapsed && (
          <span className="text-xl font-bold tracking-wider">EMPIRE</span>
        )}
      </div>

      {!collapsed && (
        <div className="mx-3 my-4 rounded-lg bg-sidebar-accent p-3">
          <p className="text-sm font-semibold">EMPIRE Workspace</p>

          <p className="text-xs opacity-70">Development environment</p>
        </div>
      )}

      <nav
        aria-label="Workspace navigation"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3"
      >
        {navigationItems.map((item) => {
          const Icon = item.icon;

          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          const className = cn(
            "flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm",
            collapsed && "justify-center px-2",
            active && "bg-sidebar-primary text-sidebar-primary-foreground",
            !active &&
              "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          );

          if (!item.implemented) {
            return (
              <div
                key={item.href}
                aria-disabled="true"
                title={`${item.title} — Coming soon`}
                className={cn(className, "cursor-not-allowed opacity-50")}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />

                {!collapsed && <span>{item.title}</span>}

                {collapsed && (
                  <span className="sr-only">{item.title} — Coming soon</span>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.title : undefined}
              aria-label={item.title}
              aria-current={active ? "page" : undefined}
              className={className}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />

              {!collapsed && <span>{item.title}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="shrink-0 border-t border-sidebar-border p-4 text-xs opacity-70">
          PROJECT EMPIRE
          <p>Enterprise Engineering Platform</p>
        </div>
      )}
    </div>
  );
}
