import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import {
  FileWarning,
  Upload,
  Sparkles,
  CalendarClock,
  CheckCircle2,
  FileText,
  Landmark,
  Send,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/Avatar";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { TODAY, relativeDay, daysUntil, getClientById } from "@/data/mockData";
import { addActivity } from "@/store/activity";
import { usePersistentState } from "@/lib/usePersistentState";

type Authority = "GST" | "Income Tax";
type NoticeStatus = "New" | "Drafting" | "Responded" | "Closed";

interface Notice {
  id: string;
  clientId: string;
  authority: Authority;
  form: string;
  title: string;
  received: string; // ISO
  due: string; // ISO
  status: NoticeStatus;
  summary: string;
  keyPoints: string[];
  draft: string;
}

function isoFrom(offset: number) {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

const NOTICES: Notice[] = [
  {
    id: "n1",
    clientId: "c4",
    authority: "GST",
    form: "ASMT-10",
    title: "Scrutiny of returns — ITC mismatch (GSTR-3B vs 2B)",
    received: isoFrom(-2),
    due: isoFrom(12),
    status: "New",
    summary:
      "The officer has scrutinised GSTR-3B for FY 2025-26 and found ITC claimed in 3B exceeding the credit auto-populated in GSTR-2B by ₹54,000. An explanation with reconciliation is sought.",
    keyPoints: [
      "Excess ITC alleged: ₹54,000 (CGST ₹27,000 + SGST ₹27,000)",
      "Period: Apr–May 2026",
      "Reply window: 15 days from issue",
      "Attach: 2B reconciliation + vendor invoices",
    ],
    draft:
      "To,\nThe Proper Officer,\n\nSub: Reply to ASMT-10 — ITC reconciliation, FY 2025-26\n\nThe difference of ₹54,000 arises from three vendors whose GSTR-1 was filed in the subsequent period; the ITC is otherwise valid and supported by tax invoices. A line-by-line 2B reconciliation and copies of the invoices are enclosed. We request that the matter be dropped.\n\nFor Krishna Traders",
  },
  {
    id: "n2",
    clientId: "c8",
    authority: "GST",
    form: "DRC-01A",
    title: "Intimation of tax ascertained — short payment",
    received: isoFrom(-5),
    due: isoFrom(5),
    status: "New",
    summary:
      "Pre-show-cause intimation alleging short payment of GST of ₹38,500 on account of a rate difference on dairy by-products. Voluntary payment or objection is invited before a formal SCN is issued.",
    keyPoints: [
      "Alleged short payment: ₹38,500 + interest",
      "Issue: classification / rate on by-products",
      "Option: pay via DRC-03 or file objection in Part B",
      "Respond before SCN to avoid penalty",
    ],
    draft:
      "We respectfully object to the ascertainment. The by-products are correctly classified at 5% per Notification 1/2017-CT(R), Schedule I. Supporting classification and HSN are enclosed. We request closure without a show-cause notice.\n\nFor Gokul Dairy",
  },
  {
    id: "n3",
    clientId: "c1",
    authority: "Income Tax",
    form: "143(1)(a)",
    title: "Proposed adjustment — TDS claimed vs 26AS",
    received: isoFrom(-8),
    due: isoFrom(7),
    status: "Drafting",
    summary:
      "CPC proposes an adjustment disallowing TDS credit of ₹21,400 as it does not match Form 26AS. Response required within 30 days, else the return will be processed with the adjustment.",
    keyPoints: [
      "TDS credit at risk: ₹21,400",
      "Cause: deductor filed 26Q late — now reflected in 26AS",
      "Action: agree/disagree on the e-filing portal",
      "Attach updated 26AS extract",
    ],
    draft:
      "We disagree with the proposed adjustment. The deductor has since filed the TDS return and the credit of ₹21,400 now appears in the updated Form 26AS (extract enclosed). We request the credit be allowed in full.\n\nFor Patel Textiles Pvt Ltd",
  },
  {
    id: "n4",
    clientId: "c10",
    authority: "GST",
    form: "ASMT-10",
    title: "Discrepancy in turnover (GSTR-1 vs 3B)",
    received: isoFrom(-10),
    due: isoFrom(3),
    status: "Drafting",
    summary:
      "Outward turnover declared in GSTR-1 is higher than in GSTR-3B by ₹2,10,000 for Q4. The officer seeks reconciliation or payment of the differential tax.",
    keyPoints: [
      "Turnover gap: ₹2,10,000",
      "Likely cause: a credit note posted in 3B but not in 1",
      "Reply window closing in 3 days",
      "Attach: month-wise reconciliation",
    ],
    draft:
      "The variance is on account of a credit note of ₹2,10,000 (Invoice adjustment, Mar 2026) duly reflected in GSTR-3B. A reconciliation statement is enclosed; no additional tax is payable.\n\nFor Sterling Pharma Pvt Ltd",
  },
  {
    id: "n5",
    clientId: "c6",
    authority: "Income Tax",
    form: "139(9)",
    title: "Defective return — Schedule BP mismatch",
    received: isoFrom(-15),
    due: isoFrom(-1),
    status: "New",
    summary:
      "The return has been treated as defective u/s 139(9): gross receipts in the P&L do not tie to Schedule BP. A corrected return must be filed within 15 days, else it will be treated as invalid.",
    keyPoints: [
      "Defect: P&L gross receipts ≠ Schedule BP",
      "Consequence: return invalid if not cured",
      "OVERDUE — file rectified return immediately",
      "Action: revise Schedule BP and re-submit",
    ],
    draft:
      "A rectified return curing the Schedule BP mismatch is being filed. The gross receipts now reconcile with the audited P&L. We request condonation of the brief delay.\n\nFor Verma Constructions",
  },
  {
    id: "n6",
    clientId: "c14",
    authority: "GST",
    form: "DRC-03",
    title: "Voluntary payment acknowledgement",
    received: isoFrom(-20),
    due: isoFrom(-6),
    status: "Responded",
    summary:
      "Acknowledgement of voluntary tax payment of ₹16,200 made via DRC-03 towards an earlier ITC reversal. No further action required; filed for record.",
    keyPoints: ["Payment: ₹16,200 via DRC-03", "Towards: Rule 42 ITC reversal", "Status: acknowledged", "No reply needed"],
    draft: "Filed for record. Payment acknowledged; matter closed.\n\nFor Trinetra Exports",
  },
  {
    id: "n7",
    clientId: "c2",
    authority: "Income Tax",
    form: "142(1)",
    title: "Inquiry before assessment — documents called for",
    received: isoFrom(-25),
    due: isoFrom(-10),
    status: "Responded",
    summary:
      "Notice u/s 142(1) calling for books of account, bank statements and party confirmations for AY 2025-26. Response with documents was uploaded on the portal.",
    keyPoints: ["Documents: books, bank statements, confirmations", "AY: 2025-26", "Submitted via e-proceedings", "Awaiting officer review"],
    draft: "All requested documents have been uploaded via the e-proceedings tab. We remain available for any clarification.\n\nFor Shah Enterprises",
  },
  {
    id: "n8",
    clientId: "c21",
    authority: "GST",
    form: "ASMT-10",
    title: "ITC reversal under Rule 42 (exempt supplies)",
    received: isoFrom(-35),
    due: isoFrom(-20),
    status: "Closed",
    summary:
      "Scrutiny on proportionate ITC reversal for exempt supplies under Rule 42. Reconciliation accepted by the officer; proceedings dropped via ASMT-12.",
    keyPoints: ["Rule 42 proportionate reversal", "Reconciliation accepted", "Closed via ASMT-12", "No demand"],
    draft: "Matter closed favourably via ASMT-12. No demand raised.\n\nFor Quantum Analytics Pvt Ltd",
  },
];

const statusVariant: Record<NoticeStatus, "warning" | "default" | "success" | "neutral"> = {
  New: "warning",
  Drafting: "default",
  Responded: "success",
  Closed: "neutral",
};

export default function Notices() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [draft, setDraft] = useState("");
  const [responded, setResponded] = usePersistentState<Record<string, boolean>>("munim.notices.responded", {});

  const notice = openId ? NOTICES.find((n) => n.id === openId) ?? null : null;

  // AI "reads" a freshly opened New notice before revealing the analysis
  useEffect(() => {
    if (!notice) return;
    setDraft(notice.draft);
    const isNew = (responded[notice.id] ? "Responded" : notice.status) === "New";
    if (isNew) {
      setReading(true);
      const id = setTimeout(() => setReading(false), 1300);
      return () => clearTimeout(id);
    }
    setReading(false);
  }, [openId]); // eslint-disable-line react-hooks/exhaustive-deps

  const effStatus = (n: Notice): NoticeStatus => (responded[n.id] ? "Responded" : n.status);

  const stats = useMemo(() => {
    const open = NOTICES.filter((n) => ["New", "Drafting"].includes(effStatus(n))).length;
    const dueWeek = NOTICES.filter((n) => {
      if (["Responded", "Closed"].includes(effStatus(n))) return false;
      const d = daysUntil(n.due);
      return d <= 7;
    }).length;
    const drafts = NOTICES.filter((n) => effStatus(n) === "Drafting").length;
    const done = NOTICES.filter((n) => ["Responded", "Closed"].includes(effStatus(n))).length;
    return { open, dueWeek, drafts, done };
  }, [responded]);

  const sendResponse = () => {
    if (!notice) return;
    setResponded((r) => ({ ...r, [notice.id]: true }));
    addActivity("⚖️", `Response filed for ${getClientById(notice.clientId)!.name} — ${notice.form} (${notice.authority})`, "Compliance");
    toast.success("Response filed on the portal ✓");
    setOpenId(null);
  };

  return (
    <FadeUp>
      <PageHeader
        title="Notices & Litigation"
        subtitle="Every GST & income-tax notice — read, summarised, and answered by Munim's AI."
        action={
          <Button onClick={() => toast.success("Notice uploaded — AI is reading it… ✓")}>
            <Upload className="size-4" /> Upload notice
          </Button>
        }
      />

      {/* stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: "Open notices", value: stats.open, icon: FileWarning, cls: "bg-warning-soft text-warning" },
          { label: "Due this week", value: stats.dueWeek, icon: CalendarClock, cls: "bg-danger-soft text-danger" },
          { label: "Drafts ready", value: stats.drafts, icon: Sparkles, cls: "bg-primary-soft text-primary" },
          { label: "Responded / closed", value: stats.done, icon: CheckCircle2, cls: "bg-success-soft text-success" },
        ].map((s) => (
          <FadeItem key={s.label}>
            <Card className="flex items-center gap-3 p-4">
              <span className={cn("grid size-10 place-items-center rounded-xl", s.cls)}>
                <s.icon className="size-5" />
              </span>
              <div>
                <div className="font-display text-2xl font-semibold tabular text-ink">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </Card>
          </FadeItem>
        ))}
      </div>

      {/* list */}
      <FadeItem>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Notice</th>
                  <th className="px-5 py-3">Received</th>
                  <th className="px-5 py-3">Due</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {NOTICES.map((n) => {
                  const client = getClientById(n.clientId)!;
                  const st = effStatus(n);
                  const overdue = !["Responded", "Closed"].includes(st) && daysUntil(n.due) < 0;
                  return (
                    <tr
                      key={n.id}
                      onClick={() => setOpenId(n.id)}
                      className={cn(
                        "cursor-pointer border-b border-border/70 transition-colors last:border-0 hover:bg-muted/40",
                        overdue && "bg-danger-soft/25"
                      )}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar initials={client.avatarInitials} seed={client.id} size="sm" />
                          <span className="truncate font-medium text-ink">{client.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={n.authority === "GST" ? "default" : "neutral"}>
                            {n.authority === "GST" ? <Landmark className="size-3" /> : <FileText className="size-3" />}
                            {n.form}
                          </Badge>
                        </div>
                        <div className="mt-1 max-w-[280px] truncate text-xs text-muted-foreground">{n.title}</div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">{format(parseISO(n.received), "dd MMM")}</td>
                      <td className={cn("px-5 py-3", overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                        {["Responded", "Closed"].includes(st) ? "—" : relativeDay(n.due)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={statusVariant[st]}>
                          {overdue && <AlertTriangle className="size-3" />} {st}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant="outline">Open</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </FadeItem>

      {/* AI Notice Reader drawer */}
      <Sheet open={notice !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="max-w-xl">
          {notice && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <Badge variant={notice.authority === "GST" ? "default" : "neutral"}>{notice.authority} · {notice.form}</Badge>
                </div>
                <SheetTitle>{notice.title}</SheetTitle>
                <SheetDescription>
                  {getClientById(notice.clientId)!.name} · received {format(parseISO(notice.received), "dd MMM yyyy")}
                </SheetDescription>
              </SheetHeader>

              <div className="-mr-2 flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-slim">
                {reading ? (
                  <div className="flex flex-col items-center gap-3 py-16 text-center">
                    <motion.span
                      className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground"
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      <Sparkles className="size-6" />
                    </motion.span>
                    <div className="font-display text-sm font-semibold text-ink">Munim is reading the notice…</div>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} className="size-2 rounded-full bg-primary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* deadline */}
                    <div className={cn("flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm", daysUntil(notice.due) < 0 ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning")}>
                      <CalendarClock className="size-4" />
                      Response due {relativeDay(notice.due)} ({format(parseISO(notice.due), "dd MMM yyyy")})
                    </div>

                    {/* summary */}
                    <div>
                      <h4 className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Sparkles className="size-4 text-primary" /> What it says
                      </h4>
                      <p className="text-[13px] leading-relaxed text-muted-foreground">{notice.summary}</p>
                    </div>

                    {/* key points */}
                    <div>
                      <h4 className="mb-1.5 text-sm font-semibold text-ink">Key points</h4>
                      <ul className="space-y-1.5">
                        {notice.keyPoints.map((k) => (
                          <li key={k} className="flex items-start gap-2 text-[13px] text-ink">
                            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" /> {k}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* draft response */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-ink">Suggested response</h4>
                        <button
                          onClick={() => toast.success("Draft regenerated ✓")}
                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <RefreshCw className="size-3" /> Regenerate
                        </button>
                      </div>
                      <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        rows={9}
                        className="w-full resize-none rounded-xl border border-border bg-canvas p-3 text-[13px] leading-relaxed text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                    </div>
                  </>
                )}
              </div>

              {!reading && effStatus(notice) !== "Closed" && (
                <Button onClick={sendResponse}>
                  <Send className="size-4" /> File response on portal
                </Button>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </FadeUp>
  );
}
