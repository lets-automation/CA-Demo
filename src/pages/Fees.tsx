import { useMemo, useState } from "react";
import { format, parseISO, addDays } from "date-fns";
import { toast } from "sonner";
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Bell,
  Send,
  CheckCircle2,
  Clock,
  Building2,
  Link2,
} from "lucide-react";
import { motion } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { KpiCard } from "@/components/KpiCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/Avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  invoices,
  getClientById,
  formatINR,
  totals,
  type Invoice,
  type InvoiceStatus,
} from "@/data/mockData";
import { addActivity } from "@/store/activity";

const COLLECTION_RATE = 91;

const statusVariant: Record<InvoiceStatus, "success" | "warning" | "danger"> = {
  Paid: "success",
  Unpaid: "warning",
  Overdue: "danger",
};

const fmt = (iso: string) => format(parseISO(iso), "dd MMM");

function Bells({ sent }: { sent: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3].map((i) => (
        <Bell
          key={i}
          className={cn(
            "size-3.5",
            i <= sent ? "fill-primary text-primary" : "text-border"
          )}
        />
      ))}
    </div>
  );
}

function CollectionRing({ value }: { value: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-12 place-items-center">
      <svg className="size-12 -rotate-90" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#ECEAE4" strokeWidth="5" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke="#047857"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
        />
      </svg>
      <span className="absolute text-[11px] font-semibold tabular text-success">{value}%</span>
    </div>
  );
}

// --- invoice preview (printable look) ---------------------------------------
function InvoicePreview({ invoice }: { invoice: Invoice }) {
  const client = getClientById(invoice.clientId)!;
  const taxable = Math.round(invoice.amount / 1.18);
  const tax = invoice.amount - taxable;
  const cgst = Math.floor(tax / 2);
  const sgst = tax - cgst;

  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
      {/* letterhead */}
      <div className="flex items-start justify-between border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Building2 className="size-4" />
            </span>
            <span className="font-display text-lg font-semibold text-ink">Sharma &amp; Associates</span>
          </div>
          <p className="mt-1 text-[11px] leading-tight text-muted-foreground">
            Chartered Accountants · Ahmedabad
            <br />
            GSTIN 24ABCDS1234E1Z9 · contact@sharmaca.in
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tax Invoice</div>
          <div className="font-mono text-sm font-semibold text-ink">{invoice.invoiceNo}</div>
        </div>
      </div>

      {/* bill to + dates */}
      <div className="flex justify-between py-4 text-xs">
        <div>
          <div className="font-semibold uppercase tracking-wide text-muted-foreground/70">Bill To</div>
          <div className="mt-1 text-sm font-medium text-ink">{client.name}</div>
          <div className="font-mono text-[11px] text-muted-foreground">{client.gstin}</div>
          <div className="text-[11px] text-muted-foreground">{client.city}</div>
        </div>
        <div className="text-right">
          <div className="text-muted-foreground">Issued: <span className="text-ink">{fmt(invoice.issuedDate)}</span></div>
          <div className="text-muted-foreground">Due: <span className="text-ink">{fmt(invoice.dueDate)}</span></div>
        </div>
      </div>

      {/* line items */}
      <table className="w-full text-xs">
        <thead>
          <tr className="border-y border-border text-left text-muted-foreground">
            <th className="py-2">Description</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-border/60">
            <td className="py-2 text-ink">Professional Fees — Accounting &amp; GST Compliance</td>
            <td className="py-2 text-right tabular text-ink">{formatINR(taxable)}</td>
          </tr>
          <tr className="border-b border-border/60 text-muted-foreground">
            <td className="py-1.5">CGST @ 9%</td>
            <td className="py-1.5 text-right tabular">{formatINR(cgst)}</td>
          </tr>
          <tr className="border-b border-border/60 text-muted-foreground">
            <td className="py-1.5">SGST @ 9%</td>
            <td className="py-1.5 text-right tabular">{formatINR(sgst)}</td>
          </tr>
          <tr>
            <td className="py-2.5 font-display text-sm font-semibold text-ink">Total Due</td>
            <td className="py-2.5 text-right font-display text-base font-semibold tabular text-ink">
              {formatINR(invoice.amount)}
            </td>
          </tr>
        </tbody>
      </table>

      {invoice.status === "Paid" && invoice.paidDate ? (
        <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-success-soft py-2.5 text-sm font-medium text-success">
          <CheckCircle2 className="size-4" /> Paid on {fmt(invoice.paidDate)}
        </div>
      ) : (
        <Button className="mt-4 w-full" size="lg" onClick={() => toast.success("Opening UPI / payment link…")}>
          <Wallet className="size-4" /> Pay {formatINR(invoice.amount)}
        </Button>
      )}
    </div>
  );
}

// --- reminder timeline -------------------------------------------------------
function ReminderTimeline({ invoice }: { invoice: Invoice }) {
  const steps = [
    { label: "Invoice sent", date: invoice.issuedDate, offset: 0 },
    { label: "Reminder 1", date: format(addDays(parseISO(invoice.issuedDate), 7), "yyyy-MM-dd"), offset: 7 },
    { label: "Reminder 2", date: format(addDays(parseISO(invoice.issuedDate), 14), "yyyy-MM-dd"), offset: 14 },
    { label: "Reminder 3", date: format(addDays(parseISO(invoice.issuedDate), 21), "yyyy-MM-dd"), offset: 21 },
  ];

  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold text-ink">Automated reminder schedule</h4>
      <ol className="relative space-y-4 border-l border-border pl-5">
        {steps.map((s, i) => {
          // step 0 (invoice) always done; reminders done if remindersSent >= i
          const done = invoice.status === "Paid" ? i === 0 : i === 0 || invoice.remindersSent >= i;
          return (
            <li key={s.label} className="relative">
              <span
                className={cn(
                  "absolute -left-[27px] grid size-5 place-items-center rounded-full ring-4 ring-card",
                  done ? "bg-success text-white" : "bg-muted text-muted-foreground"
                )}
              >
                {done ? <CheckCircle2 className="size-3.5" /> : <Clock className="size-3" />}
              </span>
              <div className="flex items-center justify-between">
                <span className={cn("text-sm font-medium", done ? "text-ink" : "text-muted-foreground")}>
                  {s.label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {done ? `sent ${fmt(s.date)}` : `scheduled ${fmt(s.date)}`}
                </span>
              </div>
              {s.offset > 0 && (
                <span className="text-[11px] text-muted-foreground/70">
                  {s.offset} days after invoice · WhatsApp + email
                </span>
              )}
            </li>
          );
        })}
        {invoice.status === "Paid" && (
          <li className="relative">
            <span className="absolute -left-[27px] grid size-5 place-items-center rounded-full bg-success text-white ring-4 ring-card">
              <Wallet className="size-3" />
            </span>
            <span className="text-sm font-medium text-success">Payment received ✓</span>
          </li>
        )}
      </ol>
    </div>
  );
}

export default function Fees() {
  const [tab, setTab] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (tab === "all") return invoices;
    const map: Record<string, InvoiceStatus> = { unpaid: "Unpaid", overdue: "Overdue", paid: "Paid" };
    return invoices.filter((i) => i.status === map[tab]);
  }, [tab]);

  const open = openId ? invoices.find((i) => i.id === openId) ?? null : null;

  const sendAll = () => {
    addActivity("🔗", "Payment links sent to all pending clients", "Fees");
    toast.success("Payment links sent to all pending clients ✓");
  };

  return (
    <FadeUp>
      <PageHeader
        title="Fees & Payments"
        subtitle="Auto-invoicing, one-tap payment links, and polite reminders — on autopilot."
        action={
          <Button onClick={sendAll}>
            <Send className="size-4" /> Send all pending links
          </Button>
        }
      />

      {/* KPI row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Billed" value={totals.feesBilled} format={formatINR} icon={IndianRupee} accent="primary" />
        <KpiCard label="Collected" value={totals.feesCollected} format={formatINR} icon={Wallet} accent="success" />
        <KpiCard label="Outstanding" value={totals.feesOutstanding} format={formatINR} icon={TrendingUp} accent="danger" />
        <FadeItem>
          <Card className="flex items-center justify-between p-5">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Collection rate</div>
              <div className="mt-2 font-display text-2xl font-semibold tabular text-ink">{COLLECTION_RATE}%</div>
              <div className="text-xs text-success">on time</div>
            </div>
            <CollectionRing value={COLLECTION_RATE} />
          </Card>
        </FadeItem>
      </div>

      {/* Tabs + table */}
      <FadeItem>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unpaid">Unpaid</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
          </TabsList>

          <TabsContent value={tab} className="mt-0">
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <th className="px-5 py-3">Client</th>
                      <th className="px-5 py-3">Invoice</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3">Issued</th>
                      <th className="px-5 py-3">Due</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Reminders</th>
                      <th className="px-5 py-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((inv) => {
                      const client = getClientById(inv.clientId)!;
                      const overdue = inv.status === "Overdue";
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setOpenId(inv.id)}
                          className={cn(
                            "cursor-pointer border-b border-border/70 transition-colors last:border-0 hover:bg-muted/40",
                            overdue && "bg-danger-soft/30"
                          )}
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar initials={client.avatarInitials} seed={client.id} size="sm" />
                              <span className="truncate font-medium text-ink">{client.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{inv.invoiceNo}</td>
                          <td className="px-5 py-3 text-right font-medium tabular text-ink">{formatINR(inv.amount)}</td>
                          <td className="px-5 py-3 text-muted-foreground">{fmt(inv.issuedDate)}</td>
                          <td className={cn("px-5 py-3", overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                            {fmt(inv.dueDate)}
                          </td>
                          <td className="px-5 py-3">
                            <Badge variant={statusVariant[inv.status]}>{inv.status}</Badge>
                          </td>
                          <td className="px-5 py-3">
                            <Bells sent={inv.remindersSent} />
                          </td>
                          <td className="px-5 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                            {inv.status === "Paid" ? (
                              <span className="inline-flex items-center gap-1 text-xs text-success">
                                <CheckCircle2 className="size-3.5" /> Paid
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  toast.success(
                                    overdue ? "Reminder sent ✓" : "Payment link sent ✓"
                                  )
                                }
                              >
                                <Link2 className="size-3.5" />
                                {overdue ? "Send reminder" : "Send link"}
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </FadeItem>

      {/* Automation banner */}
      <FadeItem className="mt-6">
        <Card className="overflow-hidden border-primary/15 bg-primary-soft/40">
          <CardContent className="flex flex-wrap items-center gap-5 p-6">
            <motion.div
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Wallet className="size-6" />
            </motion.div>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-semibold text-ink">
                🤖 Munim sends the invoice, a one-tap payment link, and up to 3 polite reminders — automatically
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Collection jumped from <span className="font-medium text-danger">60%</span> to{" "}
                <span className="font-medium text-success">91% on time</span>. No awkward follow-up calls.
              </p>
            </div>
          </CardContent>
        </Card>
      </FadeItem>

      {/* Invoice detail drawer */}
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="max-w-lg">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle>{open.invoiceNo}</SheetTitle>
                <SheetDescription>{getClientById(open.clientId)!.name}</SheetDescription>
              </SheetHeader>
              <div className="-mr-2 flex-1 space-y-6 overflow-y-auto pr-2 scrollbar-slim">
                <InvoicePreview invoice={open} />
                <ReminderTimeline invoice={open} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </FadeUp>
  );
}
