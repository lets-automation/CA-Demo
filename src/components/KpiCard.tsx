import * as React from "react";
import { Card } from "@/components/ui/card";
import { FadeItem } from "@/components/FadeUp";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";

type Accent = "primary" | "warning" | "danger" | "success";

const accentMap: Record<Accent, { ring: string; icon: string }> = {
  primary: { ring: "bg-primary-soft text-primary", icon: "text-primary" },
  warning: { ring: "bg-warning-soft text-warning", icon: "text-warning" },
  danger: { ring: "bg-danger-soft text-danger", icon: "text-danger" },
  success: { ring: "bg-success-soft text-success", icon: "text-success" },
};

/** Smooth number count-up for KPI values (respects a `prefix` like ₹). */
function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = React.useState(0);
  React.useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export function KpiCard({
  label,
  value,
  prefix,
  format,
  delta,
  icon: Icon,
  accent = "primary",
  className,
}: {
  label: string;
  value: number;
  prefix?: string;
  /** Optional formatter applied to the animated number (e.g. formatINR). */
  format?: (n: number) => string;
  delta?: { value: string; positive?: boolean };
  icon: LucideIcon;
  accent?: Accent;
  className?: string;
}) {
  const animated = useCountUp(value);
  const display = format ? format(animated) : `${prefix ?? ""}${animated.toLocaleString("en-IN")}`;
  const a = accentMap[accent];

  return (
    <FadeItem>
      <Card
        className={cn(
          "group p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift",
          className
        )}
      >
        <div className="flex items-start justify-between">
          <span className="text-sm font-medium text-muted-foreground">{label}</span>
          <span className={cn("flex size-9 items-center justify-center rounded-xl", a.ring)}>
            <Icon className={cn("size-4.5", a.icon)} />
          </span>
        </div>
        <div className="mt-3 font-display text-3xl font-semibold tabular tracking-tight text-ink">
          {display}
        </div>
        {delta && (
          <div
            className={cn(
              "mt-1.5 flex items-center gap-1 text-xs font-medium",
              delta.positive === false ? "text-danger" : "text-success"
            )}
          >
            {delta.positive === false ? (
              <ArrowDownRight className="size-3.5" />
            ) : (
              <ArrowUpRight className="size-3.5" />
            )}
            {delta.value}
          </div>
        )}
      </Card>
    </FadeItem>
  );
}
