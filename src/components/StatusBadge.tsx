import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Loader2,
  FileClock,
  AlertTriangle,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";

export type Status =
  | "Filed"
  | "In Progress"
  | "Pending Docs"
  | "Overdue"
  | "Upcoming";

type Variant = "default" | "success" | "warning" | "danger" | "neutral";

const config: Record<Status, { variant: Variant; icon: LucideIcon }> = {
  Filed: { variant: "success", icon: CheckCircle2 },
  "In Progress": { variant: "default", icon: Loader2 },
  "Pending Docs": { variant: "warning", icon: FileClock },
  Overdue: { variant: "danger", icon: AlertTriangle },
  Upcoming: { variant: "neutral", icon: CalendarClock },
};

export function StatusBadge({
  status,
  className,
  withIcon = true,
}: {
  status: Status;
  className?: string;
  withIcon?: boolean;
}) {
  const { variant, icon: Icon } = config[status];
  return (
    <Badge variant={variant} className={cn("whitespace-nowrap", className)}>
      {withIcon && (
        <Icon
          className={cn("size-3", status === "In Progress" && "animate-spin")}
        />
      )}
      {status}
    </Badge>
  );
}
