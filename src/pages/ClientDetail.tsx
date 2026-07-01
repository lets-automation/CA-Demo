import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Copy,
  Phone,
  Mail,
  MapPin,
  MessageSquareText,
  FileText,
  BellRing,
  Send,
  Sparkles,
  Upload,
  CalendarDays,
} from "lucide-react";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/Avatar";
import { ServicePills } from "@/components/ServicePills";
import { StatusBadge, type Status } from "@/components/StatusBadge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  getClientById,
  tasksForClient,
  docsForClient,
  invoicesForClient,
  formatINR,
  relativeDay,
  type DocItem,
  type DocStatus,
  type DocSource,
} from "@/data/mockData";

function Copyable({ label, value }: { label: string; value: string }) {
  const copy = () => {
    navigator.clipboard?.writeText(value);
    toast.success(`${label} copied ✓`);
  };
  return (
    <button
      onClick={copy}
      className="group inline-flex items-center gap-1.5 rounded-lg font-mono text-sm text-ink transition-colors hover:text-primary"
      title={`Copy ${label}`}
    >
      {value}
      <Copy className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}

const docStatusVariant: Record<DocStatus, "success" | "warning" | "default"> = {
  "Auto-filed": "success",
  Received: "default",
  Pending: "warning",
};

const sourceTint: Record<DocSource, string> = {
  WhatsApp: "bg-success-soft text-success",
  Email: "bg-slate-soft text-slate-deep",
  Upload: "bg-primary-soft text-primary",
};

function DocRow({ doc }: { doc: DocItem }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
      <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
        <FileText className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-ink">{doc.name}</div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold", sourceTint[doc.source])}>
            {doc.source}
          </span>
          {doc.sizeKb > 0 && <span>{doc.sizeKb} KB</span>}
        </div>
      </div>
      <Badge variant={docStatusVariant[doc.status]}>{doc.status}</Badge>
    </div>
  );
}

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const client = id ? getClientById(id) : undefined;

  if (!client) {
    return (
      <FadeUp className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">Client not found.</p>
        <Button asChild variant="outline">
          <Link to="/clients">
            <ArrowLeft className="size-4" /> Back to clients
          </Link>
        </Button>
      </FadeUp>
    );
  }

  const tasks = tasksForClient(client.id);
  const docs = docsForClient(client.id);
  const clientInvoices = invoicesForClient(client.id);

  // Synthesised per-client AI activity (always feels alive)
  const recentActivity = [
    ...docs
      .filter((d) => d.status === "Auto-filed")
      .slice(0, 2)
      .map((d) => ({ icon: "📥", text: `Auto-filed '${d.name}' under ${client.name}` })),
    ...tasks
      .filter((t) => t.status !== "Filed")
      .slice(0, 2)
      .map((t) => ({
        icon: "🔔",
        text: `Auto-reminder scheduled for ${t.type} (${t.period}) — due ${relativeDay(t.dueDate)}`,
      })),
    { icon: "📲", text: `Document checklist delivered to ${client.contactName} on WhatsApp` },
  ].slice(0, 5);

  return (
    <FadeUp>
      <FadeItem className="mb-4">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link to="/clients">
            <ArrowLeft className="size-4" /> Clients
          </Link>
        </Button>
      </FadeItem>

      {/* Header */}
      <FadeItem>
        <Card className="mb-6 p-6">
          <div className="flex flex-wrap items-start gap-5">
            <Avatar initials={client.avatarInitials} seed={client.id} size="lg" className="size-16 text-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-display text-2xl font-semibold text-ink">{client.name}</h1>
                <Badge variant="success">Active</Badge>
                <Badge variant="neutral">{client.type}</Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold uppercase text-muted-foreground/70">GSTIN</span>
                  <Copyable label="GSTIN" value={client.gstin} />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold uppercase text-muted-foreground/70">PAN</span>
                  <Copyable label="PAN" value={client.pan} />
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {client.phone}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" /> {client.city}
                </span>
              </div>

              <div className="mt-3">
                <ServicePills services={client.services} />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate("/documents")}>
                <MessageSquareText className="size-4" /> Open in WhatsApp Bot
              </Button>
              <Button variant="outline" onClick={() => navigate("/reports")}>
                <FileText className="size-4" /> Generate P&L
              </Button>
            </div>
          </div>
        </Card>
      </FadeItem>

      {/* Tabs */}
      <FadeItem>
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="compliance">Compliance</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="fees">Fees</TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Key Facts</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                  {[
                    { label: "Constitution", value: client.type },
                    { label: "Contact", value: client.contactName },
                    { label: "City", value: client.city },
                    { label: "Annual Fee", value: formatINR(client.feeAnnual) },
                    { label: "Onboarded", value: client.onboardedDate },
                    { label: "Open Tasks", value: String(tasks.filter((t) => t.status !== "Filed").length) },
                  ].map((f) => (
                    <div key={f.label}>
                      <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">
                        {f.label}
                      </div>
                      <div className="mt-1 text-sm font-medium tabular text-ink">{f.value}</div>
                    </div>
                  ))}
                  <div className="col-span-2 sm:col-span-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">
                      Email
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                      <Mail className="size-3.5 text-muted-foreground" /> {client.email}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="size-4 text-primary" /> Recent AI Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {recentActivity.map((e, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-sm">
                          {e.icon}
                        </span>
                        <p className="text-[13px] leading-snug text-ink">{e.text}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Compliance */}
          <TabsContent value="compliance">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Compliance Tasks</CardTitle>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => toast.success("Reminder sent via WhatsApp ✓")}
                >
                  <BellRing className="size-4" /> Remind all
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border px-4 py-3"
                  >
                    <CalendarDays className="size-4 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink">
                        {t.type} <span className="text-muted-foreground">· {t.period}</span>
                      </div>
                      <div
                        className={cn(
                          "text-xs",
                          t.status === "Overdue" ? "text-danger" : "text-muted-foreground"
                        )}
                      >
                        Due {relativeDay(t.dueDate)} · {t.assignedTo}
                      </div>
                    </div>
                    <StatusBadge status={t.status as Status} />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toast.success("Reminder sent via WhatsApp ✓")}
                    >
                      <BellRing className="size-3.5" /> Send reminder
                    </Button>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">No tasks on record.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documents */}
          <TabsContent value="documents">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Documents</CardTitle>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => toast.success("Document checklist sent on WhatsApp ✓")}
                >
                  <Send className="size-4" /> Request documents
                </Button>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {docs.map((d) => (
                  <DocRow key={d.id} doc={d} />
                ))}
                {docs.length === 0 && (
                  <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
                    No documents yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fees */}
          <TabsContent value="fees">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Invoices</CardTitle>
                <Button
                  size="sm"
                  variant="soft"
                  onClick={() => toast.success("Payment link sent ✓")}
                >
                  <Upload className="size-4" /> Send payment link
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {clientInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-border px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-sm font-medium text-ink">{inv.invoiceNo}</div>
                      <div className="text-xs text-muted-foreground">
                        Due {relativeDay(inv.dueDate)} · {inv.remindersSent} reminders sent
                      </div>
                    </div>
                    <span className="font-display text-base font-semibold tabular text-ink">
                      {formatINR(inv.amount)}
                    </span>
                    <Badge
                      variant={
                        inv.status === "Paid" ? "success" : inv.status === "Overdue" ? "danger" : "warning"
                      }
                    >
                      {inv.status}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toast.success("Payment link sent ✓")}
                    >
                      Send link
                    </Button>
                  </div>
                ))}
                {clientInvoices.length === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">No invoices yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </FadeItem>
    </FadeUp>
  );
}
