import {
  LayoutDashboard,
  Bot,
  Users,
  CalendarCheck,
  GitCompare,
  FileWarning,
  MessageSquareText,
  ScanLine,
  Receipt,
  UserPlus,
  LineChart,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

/** Primary firm-side navigation. */
export const navItems: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "AI Assistant", to: "/assistant", icon: Bot },
  { label: "Clients", to: "/clients", icon: Users },
  { label: "Compliance Calendar", to: "/compliance", icon: CalendarCheck },
  { label: "GST Reconciliation", to: "/reconciliation", icon: GitCompare },
  { label: "Notices & Litigation", to: "/notices", icon: FileWarning },
  { label: "Documents", to: "/documents", icon: MessageSquareText },
  { label: "Invoice Extraction", to: "/extraction", icon: ScanLine },
  { label: "Fees & Payments", to: "/fees", icon: Receipt },
  { label: "Onboarding", to: "/onboarding", icon: UserPlus },
  { label: "Reports & P&L", to: "/reports", icon: LineChart },
];
