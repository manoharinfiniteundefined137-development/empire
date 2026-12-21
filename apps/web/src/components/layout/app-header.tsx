"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft } from "lucide-react";

import { navigationItems } from "@/config/navigation";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type AppHeaderProps = {
  collapsed: boolean;
  onToggleSidebar: () => void;
  mobileNavigation: React.ReactNode;
};

export function AppHeader({
  collapsed,
  onToggleSidebar,
  mobileNavigation,
}: AppHeaderProps) {
  const pathname = usePathname();

  const currentPage = navigationItems.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/" && pathname.startsWith(`${item.href}/`)),
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card px-4">
      <div className="flex min-w-0 items-center gap-3">
        {mobileNavigation}

        <Button
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex"
          onClick={onToggleSidebar}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="desktop-sidebar"
        >
          <PanelLeft className="size-5" />
        </Button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-sm"
        >
          <Link href="/" className="hidden text-muted-foreground sm:inline">
            Workspace
          </Link>

          <span aria-hidden="true" className="hidden sm:inline">
            /
          </span>

          <span aria-current="page" className="truncate font-medium">
            {currentPage?.title ?? "Workspace"}
          </span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <ThemeToggle />

        <Avatar aria-label="Development user">
          <AvatarFallback>MK</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
