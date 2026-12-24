import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  CalendarDays,
  CalendarClock,
  ContactRound,
  FileText,
  MessageSquare,
  ChartNoAxesCombined,
  Workflow,
  Sparkles,
  BookOpen,
  CreditCard,
  ShieldCheck,
  Palette,
  Building2,
  Settings,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  implemented: boolean;
};

export const navigationItems: NavigationItem[] = [
  {
    title: "Overview",
    href: "/",
    icon: LayoutDashboard,
    implemented: true,
  },
  {
    title: "Projects",
    href: "/projects",
    icon: FolderKanban,
    implemented: true,
  },
  {
    title: "Tasks",
    href: "/tasks",
    icon: ListTodo,
    implemented: false,
  },
  {
    title: "Organizations",
    href: "/organizations",
    icon: Building2,
    implemented: false,
  },
  {
    title: "Employees",
    href: "/employees",
    icon: Users,
    implemented: false,
  },
  {
    title: "Resources",
    href: "/resources",
    icon: CalendarClock,
    implemented: false,
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
    implemented: false,
  },
  {
    title: "CRM",
    href: "/crm",
    icon: ContactRound,
    implemented: false,
  },
  {
    title: "Documents",
    href: "/documents",
    icon: FileText,
    implemented: false,
  },
  {
    title: "Communication",
    href: "/communication",
    icon: MessageSquare,
    implemented: false,
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: ChartNoAxesCombined,
    implemented: false,
  },
  {
    title: "Workflows",
    href: "/workflows",
    icon: Workflow,
    implemented: false,
  },
  {
    title: "AI Copilot",
    href: "/ai-copilot",
    icon: Sparkles,
    implemented: false,
  },
  {
    title: "Knowledge Base",
    href: "/knowledge-base",
    icon: BookOpen,
    implemented: false,
  },
  {
    title: "Billing",
    href: "/billing",
    icon: CreditCard,
    implemented: false,
  },
  {
    title: "Administration",
    href: "/administration",
    icon: ShieldCheck,
    implemented: false,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    implemented: true,
  },
  {
    title: "Design System",
    href: "/design-system",
    icon: Palette,
    implemented: true,
  },
];
