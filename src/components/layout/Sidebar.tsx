import { NavLink } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { navItems } from "./nav";

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        {/* simple ledger / M mark */}
        <svg viewBox="0 0 32 32" className="size-5" fill="none">
          <path
            d="M9 22V10h2.6l4.4 7 4.4-7H23v12h-2.4v-7.6L16.4 20h-.8L11.4 14.4V22H9z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="font-display text-lg font-semibold tracking-tight text-ink">
          Munim
        </div>
        <div className="text-[11px] font-medium text-muted-foreground">
          AI Practice OS
        </div>
      </div>
    </div>
  );
}

function itemClasses(isActive: boolean) {
  return cn(
    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
    isActive
      ? "bg-primary-soft text-primary"
      : "text-muted-foreground hover:bg-muted/70 hover:text-ink"
  );
}

export function Sidebar({
  mobileOpen = false,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  return (
    <>
      {/* backdrop (mobile only) */}
      {mobileOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-[2px] lg:hidden"
          aria-hidden
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-border bg-card transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0 shadow-lift" : "-translate-x-full"
        )}
      >
      <div className="flex h-16 items-center border-b border-border px-4">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 scrollbar-slim">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === "/"}>
            {({ isActive }) => (
              <span className={itemClasses(isActive)}>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
                )}
                <item.icon className="size-4.5 shrink-0" />
                {item.label}
              </span>
            )}
          </NavLink>
        ))}

        <div className="my-3 h-px bg-border" />

        <NavLink to="/portal">
          {({ isActive }) => (
            <span className={itemClasses(isActive)}>
              <ExternalLink className="size-4.5 shrink-0" />
              Client Portal
            </span>
          )}
        </NavLink>
      </nav>

      <div className="border-t border-border p-3">
        <div className="rounded-xl bg-primary-soft/60 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-success" />
            </span>
            Automations running
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
            Munim is chasing docs &amp; sending reminders for you.
          </p>
        </div>
      </div>
      </aside>
    </>
  );
}
