import { cn } from "@/lib/utils";
import type { ComplianceType } from "@/data/mockData";

/** Colour a compliance task by its statutory family. Shared across pages. */
const typeTint: Record<ComplianceType, string> = {
  "GSTR-1": "text-primary border-primary/20 bg-primary-soft/50",
  "GSTR-3B": "text-primary border-primary/20 bg-primary-soft/50",
  "TDS 24Q": "text-warning border-warning/20 bg-warning-soft/60",
  "TDS 26Q": "text-warning border-warning/20 bg-warning-soft/60",
  ITR: "text-success border-success/20 bg-success-soft/60",
  "AOC-4": "text-slate-deep border-border bg-slate-soft",
  "MGT-7": "text-slate-deep border-border bg-slate-soft",
  "Advance Tax": "text-danger border-danger/20 bg-danger-soft/60",
};

export function TypePill({
  type,
  className,
}: {
  type: ComplianceType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold",
        typeTint[type],
        className
      )}
    >
      {type}
    </span>
  );
}
