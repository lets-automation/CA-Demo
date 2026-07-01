import { useLocation, Link } from "react-router-dom";
import { Search, Plus, Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { navItems } from "./nav";
import { useActivity } from "@/store/activity";

function usePageTitle() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/clients/")) return "Client Detail";
  if (pathname === "/portal") return "Client Portal";
  const match = navItems.find((n) =>
    n.to === "/" ? pathname === "/" : pathname.startsWith(n.to)
  );
  return match?.label ?? "Munim";
}

function ActivityBell() {
  const events = useActivity();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="AI activity"
          className="relative grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
        >
          <Bell className="size-5" />
          <span className="absolute right-2 top-2 size-2 animate-pulse-dot rounded-full border-2 border-canvas bg-danger" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>AI Activity</span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-success" /> live
          </span>
        </DropdownMenuLabel>
        <div className="max-h-80 overflow-y-auto scrollbar-slim">
          {events.slice(0, 10).map((e) => (
            <div key={e.id} className="flex items-start gap-2.5 rounded-lg px-2.5 py-2">
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-sm">{e.icon}</span>
              <div className="min-w-0">
                <p className="text-[13px] leading-snug text-ink">{e.text}</p>
                <span className="text-[11px] text-muted-foreground">{e.timeAgo}</span>
              </div>
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const title = usePageTitle();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-canvas/80 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="grid size-9 shrink-0 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-ink lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      <h2 className="font-display text-base font-semibold text-ink">{title}</h2>

      <div className="relative ml-2 hidden flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          aria-label="Global search"
          placeholder="Search clients, deadlines, invoices…"
          className="h-9 w-full max-w-md rounded-xl border border-border bg-card pl-9 pr-3 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Button asChild size="sm" className="gap-1.5">
          <Link to="/onboarding">
            <Plus className="size-4" />
            <span className="hidden sm:inline">New</span>
          </Link>
        </Button>

        <div className="hidden items-center gap-1.5 rounded-full border border-success/20 bg-success-soft px-2.5 py-1 text-xs font-medium text-success lg:flex">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-success" />
          </span>
          Automations running
        </div>

        <ActivityBell />

        <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card py-1 pl-1 pr-1 sm:pr-3">
          <div className="grid size-8 place-items-center rounded-lg bg-primary font-display text-sm font-semibold text-primary-foreground">
            RS
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="text-xs font-semibold text-ink">CA Rajesh Sharma</div>
            <div className="text-[11px] text-muted-foreground">Sharma &amp; Associates</div>
          </div>
        </div>
      </div>
    </header>
  );
}
