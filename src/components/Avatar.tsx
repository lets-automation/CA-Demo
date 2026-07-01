import { cn } from "@/lib/utils";

const palette = [
  "bg-primary-soft text-primary",
  "bg-warning-soft text-warning",
  "bg-success-soft text-success",
  "bg-danger-soft text-danger",
  "bg-slate-soft text-slate-deep",
];

function tint(seed: string) {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return palette[sum % palette.length];
}

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
};

/** Initials avatar with a deterministic soft tint per client. */
export function Avatar({
  initials,
  seed,
  size = "md",
  className,
}: {
  initials: string;
  /** Stable seed for color (defaults to initials). */
  seed?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-xl font-display font-semibold",
        tint(seed ?? initials),
        sizes[size],
        className
      )}
    >
      {initials}
    </span>
  );
}
