import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Search,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  MoreHorizontal,
  Phone,
  MessageSquareText,
  FileText,
} from "lucide-react";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/Avatar";
import { ServicePills } from "@/components/ServicePills";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  clients,
  feeStatusForClient,
  nextDeadlineForClient,
  relativeDay,
  type Client,
  type ServiceType,
} from "@/data/mockData";

const filters: ("All" | ServiceType)[] = ["All", "GST", "TDS", "ITR", "ROC"];

function FeeBadge({ clientId }: { clientId: string }) {
  const status = feeStatusForClient(clientId);
  const variant = status === "Paid" ? "success" : status === "Overdue" ? "danger" : "warning";
  return <Badge variant={variant}>{status}</Badge>;
}

function NextDeadline({ clientId }: { clientId: string }) {
  const task = nextDeadlineForClient(clientId);
  if (!task)
    return <span className="text-sm text-muted-foreground">—</span>;
  const overdue = task.status === "Overdue";
  return (
    <div className="leading-tight">
      <div className="text-sm font-medium text-ink">{task.type}</div>
      <div className={cn("text-xs", overdue ? "text-danger" : "text-muted-foreground")}>
        {relativeDay(task.dueDate)}
      </div>
    </div>
  );
}

function RowMenu({ client }: { client: Client }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={`Actions for ${client.name}`}
          onClick={(e) => e.stopPropagation()}
          className="grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
        >
          <MoreHorizontal className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuLabel>{client.name}</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => toast.success("Reminder sent via WhatsApp ✓")}>
          <MessageSquareText /> Send reminder
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => toast.success(`Calling ${client.contactName}…`)}>
          <Phone /> Call contact
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast.success("P&L generation queued")}>
          <FileText /> Generate P&L
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ClientCard({ client, onOpen }: { client: Client; onOpen: () => void }) {
  return (
    <Card
      onClick={onOpen}
      className="group cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-start gap-3">
        <Avatar initials={client.avatarInitials} seed={client.id} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-base font-semibold text-ink">
            {client.name}
          </div>
          <div className="text-xs text-muted-foreground">{client.type} · {client.city}</div>
        </div>
        <RowMenu client={client} />
      </div>
      <div className="mt-4 space-y-3">
        <ServicePills services={client.services} />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <NextDeadline clientId={client.id} />
          <FeeBadge clientId={client.id} />
        </div>
      </div>
    </Card>
  );
}

export default function Clients() {
  const navigate = useNavigate();
  const [view, setView] = useState<"table" | "grid">("table");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const matchesFilter = filter === "All" || c.services.includes(filter);
      const matchesQuery = c.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <FadeUp>
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} active clients across GST, TDS, ITR, ROC & advisory.`}
        action={
          <Button onClick={() => toast.success("New client form — coming soon")}>
            <Plus className="size-4" /> Add Client
          </Button>
        }
      />

      {/* Controls */}
      <FadeItem className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-muted"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clients…"
              className="h-9 w-52 rounded-xl border border-border bg-card pl-9 pr-3 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            />
          </div>
          <div className="flex items-center rounded-xl border border-border bg-card p-0.5">
            <button
              onClick={() => setView("table")}
              className={cn(
                "grid size-8 place-items-center rounded-lg transition-colors",
                view === "table" ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-ink"
              )}
              aria-label="Table view"
            >
              <TableIcon className="size-4" />
            </button>
            <button
              onClick={() => setView("grid")}
              className={cn(
                "grid size-8 place-items-center rounded-lg transition-colors",
                view === "grid" ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-ink"
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="size-4" />
            </button>
          </div>
        </div>
      </FadeItem>

      {/* Results */}
      {view === "table" ? (
        <FadeItem>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-3">Client</th>
                    <th className="px-5 py-3">GSTIN</th>
                    <th className="px-5 py-3">Services</th>
                    <th className="px-5 py-3">Next Deadline</th>
                    <th className="px-5 py-3">Fees</th>
                    <th className="px-5 py-3 text-right"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/clients/${c.id}`)}
                      className="cursor-pointer border-b border-border/70 transition-colors last:border-0 hover:bg-muted/40"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar initials={c.avatarInitials} seed={c.id} size="sm" />
                          <div className="leading-tight">
                            <div className="font-medium text-ink">{c.name}</div>
                            <div className="text-xs text-muted-foreground">{c.type}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground tabular">
                        {c.gstin}
                      </td>
                      <td className="px-5 py-3">
                        <ServicePills services={c.services} />
                      </td>
                      <td className="px-5 py-3">
                        <NextDeadline clientId={c.id} />
                      </td>
                      <td className="px-5 py-3">
                        <FeeBadge clientId={c.id} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <RowMenu client={c} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </FadeItem>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <FadeItem key={c.id}>
              <ClientCard client={c} onOpen={() => navigate(`/clients/${c.id}`)} />
            </FadeItem>
          ))}
        </div>
      )}

      {filtered.length === 0 && (
        <FadeItem>
          <Card className="flex flex-col items-center gap-2 py-16 text-center">
            <Search className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No clients match your search.</p>
          </Card>
        </FadeItem>
      )}
    </FadeUp>
  );
}
