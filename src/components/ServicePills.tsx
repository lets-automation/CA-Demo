import { cn } from "@/lib/utils";
import type { ServiceType } from "@/data/mockData";

const serviceTint: Record<ServiceType, string> = {
  GST: "bg-primary-soft text-primary",
  TDS: "bg-warning-soft text-warning",
  ITR: "bg-success-soft text-success",
  ROC: "bg-slate-soft text-slate-deep",
  Advisory: "bg-danger-soft text-danger",
};

export function ServicePills({
  services,
  className,
}: {
  services: ServiceType[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {services.map((s) => (
        <span
          key={s}
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
            serviceTint[s]
          )}
        >
          {s}
        </span>
      ))}
    </div>
  );
}
