import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  GitCompare,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  TriangleAlert,
  PlusCircle,
  ShieldAlert,
  IndianRupee,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FadeUp } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatINR } from "@/data/mockData";
import { addActivity } from "@/store/activity";

type ReconStatus = "Matched" | "Mismatch" | "Missing in 2B" | "Missing in Books";

interface ReconRow {
  id: string;
  vendor: string;
  gstin: string;
  invoiceNo: string;
  date: string;
  booksTax: number; // ITC as per purchase register
  portalTax: number; // ITC as per GSTR-2B
  status: ReconStatus;
  reason?: string;
  vendorFiled: boolean;
}

// Reconciliation for Patel Textiles · GSTR-2B vs Purchase Register · May 2026
const ROWS: ReconRow[] = [
  { id: "r1", vendor: "Gujarat Cotton Mills", gstin: "24AAACG4821F1Z5", invoiceNo: "GCM/26-27/0421", date: "28 May", booksTax: 10800, portalTax: 10800, status: "Matched", vendorFiled: true },
  { id: "r2", vendor: "Reliable Packaging Co.", gstin: "24AABCR5567H1Z2", invoiceNo: "RPC-2026-558", date: "30 May", booksTax: 4500, portalTax: 4500, status: "Matched", vendorFiled: true },
  { id: "r3", vendor: "Speed Logistics Pvt Ltd", gstin: "27AADCS9012K1Z8", invoiceNo: "SL/INV/1209", date: "31 May", booksTax: 9000, portalTax: 9000, status: "Matched", vendorFiled: true },
  { id: "r4", vendor: "Anil Yarn Traders", gstin: "24AAFCA1122B1Z3", invoiceNo: "AYT-77", date: "22 May", booksTax: 7200, portalTax: 6300, status: "Mismatch", reason: "Tax differs — books ₹7,200 vs 2B ₹6,300", vendorFiled: true },
  { id: "r5", vendor: "Shree Dyes & Chemicals", gstin: "24AAGCS3344K1Z9", invoiceNo: "SDC/2026/14", date: "18 May", booksTax: 5400, portalTax: 0, status: "Missing in 2B", reason: "Vendor has not filed GSTR-1", vendorFiled: false },
  { id: "r6", vendor: "Metro Hardware", gstin: "24ABXPM7788L1Z1", invoiceNo: "MH-203", date: "12 May", booksTax: 3600, portalTax: 0, status: "Missing in 2B", reason: "Vendor has not filed GSTR-1", vendorFiled: false },
  { id: "r7", vendor: "Patel Power Looms", gstin: "24AAECP9090F1Z4", invoiceNo: "PPL/55", date: "25 May", booksTax: 12600, portalTax: 12600, status: "Matched", vendorFiled: true },
  { id: "r8", vendor: "Kiran Transport", gstin: "24AAHFK2210R1Z8", invoiceNo: "KT-881", date: "27 May", booksTax: 0, portalTax: 1800, status: "Missing in Books", reason: "In 2B but not recorded — claim ₹1,800 ITC", vendorFiled: true },
  { id: "r9", vendor: "Vande Stationers", gstin: "24ABMPV4471H1Z6", invoiceNo: "VS-09", date: "09 May", booksTax: 900, portalTax: 900, status: "Matched", vendorFiled: true },
  { id: "r10", vendor: "Gokul Packaging", gstin: "24AABFG6655P1Z2", invoiceNo: "GP/118", date: "20 May", booksTax: 8100, portalTax: 7200, status: "Mismatch", reason: "Tax differs — books ₹8,100 vs 2B ₹7,200", vendorFiled: true },
  { id: "r11", vendor: "Sun Infotech", gstin: "24AADCS1212K1Z7", invoiceNo: "SI-2026-3", date: "15 May", booksTax: 4320, portalTax: 0, status: "Missing in 2B", reason: "Vendor has not filed GSTR-1", vendorFiled: false },
  { id: "r12", vendor: "Apex Couriers", gstin: "24ABKPA9023M1Z5", invoiceNo: "AC-440", date: "29 May", booksTax: 0, portalTax: 540, status: "Missing in Books", reason: "In 2B but not recorded — claim ₹540 ITC", vendorFiled: true },
];

const statusMeta: Record<ReconStatus, { variant: "success" | "warning" | "danger" | "default"; icon: typeof CheckCircle2 }> = {
  Matched: { variant: "success", icon: CheckCircle2 },
  Mismatch: { variant: "warning", icon: TriangleAlert },
  "Missing in 2B": { variant: "danger", icon: AlertTriangle },
  "Missing in Books": { variant: "default", icon: PlusCircle },
};

const totalBooksITC = ROWS.reduce((s, r) => s + r.booksTax, 0);
const matchedITC = ROWS.filter((r) => r.status === "Matched").reduce((s, r) => s + r.booksTax, 0);
const atRiskITC = ROWS.reduce((s, r) => {
  if (r.status === "Missing in 2B") return s + r.booksTax;
  if (r.status === "Mismatch") return s + Math.max(0, r.booksTax - r.portalTax);
  return s;
}, 0);
const toClaimITC = ROWS.filter((r) => r.status === "Missing in Books").reduce((s, r) => s + r.portalTax, 0);
const vendorsNotFiled = new Set(ROWS.filter((r) => !r.vendorFiled).map((r) => r.vendor)).size;

type Phase = "idle" | "running" | "done";

export default function Reconciliation() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [tab, setTab] = useState("all");

  const run = () => {
    setPhase("running");
    setTimeout(() => {
      setPhase("done");
      addActivity("🔍", `GST 2B reconciliation run for Patel Textiles — ${formatINR(atRiskITC)} ITC flagged at risk`, "Compliance");
    }, 1400);
  };

  const rows = useMemo(() => {
    if (tab === "all") return ROWS;
    if (tab === "matched") return ROWS.filter((r) => r.status === "Matched");
    if (tab === "mismatch") return ROWS.filter((r) => r.status === "Mismatch");
    return ROWS.filter((r) => r.status === "Missing in 2B" || r.status === "Missing in Books");
  }, [tab]);

  return (
    <FadeUp>
      <PageHeader
        title="GST Reconciliation"
        subtitle="GSTR-2B vs your purchase register — Munim matches every invoice and flags ITC at risk."
        action={
          phase === "done" && (
            <Button variant="outline" onClick={() => setPhase("idle")}>
              <RotateCcw className="size-4" /> Re-run
            </Button>
          )
        }
      />

      <AnimatePresence mode="wait">
        {phase === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card className="flex flex-col items-center gap-4 py-20 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary">
                <GitCompare className="size-7" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">Reconcile Patel Textiles · May 2026</h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Munim pulls GSTR-2B from the portal and matches it line-by-line against the purchase register.
                </p>
              </div>
              <Button size="lg" onClick={run}>
                <Sparkles className="size-4" /> Run 2B reconciliation
              </Button>
            </Card>
          </motion.div>
        )}

        {phase === "running" && (
          <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card className="flex flex-col items-center gap-4 py-24 text-center">
              <motion.span
                className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground"
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              >
                <GitCompare className="size-7" />
              </motion.span>
              <div className="font-display text-base font-semibold text-ink">Matching 2B against purchase register…</div>
            </Card>
          </motion.div>
        )}

        {phase === "done" && (
          <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* AI insight banner */}
            <Card className="overflow-hidden border-danger/20 bg-danger-soft/30">
              <CardContent className="flex flex-wrap items-center gap-4 p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-danger text-white">
                  <ShieldAlert className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-semibold text-ink">
                    🤖 {formatINR(atRiskITC)} ITC at risk this month — {vendorsNotFiled} vendors haven't filed GSTR-1
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Plus {formatINR(toClaimITC)} extra credit sitting in 2B that isn't in your books yet.
                  </p>
                </div>
                <Button variant="outline" onClick={() => { addActivity("📲", "Reminder sent to non-compliant vendors to file GSTR-1", "Compliance"); toast.success("Reminders sent to pending vendors ✓"); }}>
                  Chase vendors
                </Button>
              </CardContent>
            </Card>

            {/* stats */}
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {[
                { label: "ITC in Books", value: formatINR(totalBooksITC), icon: IndianRupee, cls: "bg-primary-soft text-primary" },
                { label: "Matched & Safe", value: formatINR(matchedITC), icon: CheckCircle2, cls: "bg-success-soft text-success" },
                { label: "ITC at Risk", value: formatINR(atRiskITC), icon: AlertTriangle, cls: "bg-danger-soft text-danger" },
                { label: "Extra to Claim", value: formatINR(toClaimITC), icon: PlusCircle, cls: "bg-primary-soft text-primary" },
              ].map((s) => (
                <Card key={s.label} className="p-4">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                    <span className={cn("grid size-8 place-items-center rounded-lg", s.cls)}>
                      <s.icon className="size-4" />
                    </span>
                  </div>
                  <div className="mt-2 font-display text-xl font-semibold tabular text-ink">{s.value}</div>
                </Card>
              ))}
            </div>

            {/* table */}
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="all">All ({ROWS.length})</TabsTrigger>
                <TabsTrigger value="matched">Matched</TabsTrigger>
                <TabsTrigger value="mismatch">Mismatch</TabsTrigger>
                <TabsTrigger value="missing">Missing</TabsTrigger>
              </TabsList>
              <TabsContent value={tab} className="mt-0">
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          <th className="px-5 py-3">Vendor</th>
                          <th className="px-5 py-3">Invoice</th>
                          <th className="px-5 py-3 text-right">ITC (Books)</th>
                          <th className="px-5 py-3 text-right">ITC (2B)</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => {
                          const meta = statusMeta[r.status];
                          const danger = r.status === "Missing in 2B";
                          return (
                            <tr key={r.id} className={cn("border-b border-border/70 last:border-0", danger && "bg-danger-soft/20")}>
                              <td className="px-5 py-3">
                                <div className="font-medium text-ink">{r.vendor}</div>
                                <div className="font-mono text-[11px] text-muted-foreground">{r.gstin}</div>
                              </td>
                              <td className="px-5 py-3">
                                <div className="font-mono text-xs text-ink">{r.invoiceNo}</div>
                                <div className="text-[11px] text-muted-foreground">{r.date} 2026</div>
                              </td>
                              <td className="px-5 py-3 text-right tabular text-ink">{r.booksTax ? formatINR(r.booksTax) : "—"}</td>
                              <td className="px-5 py-3 text-right tabular text-ink">{r.portalTax ? formatINR(r.portalTax) : "—"}</td>
                              <td className="px-5 py-3">
                                <Badge variant={meta.variant}>
                                  <meta.icon className="size-3" /> {r.status}
                                </Badge>
                                {r.reason && <div className="mt-1 max-w-[220px] text-[11px] text-muted-foreground">{r.reason}</div>}
                              </td>
                              <td className="px-5 py-3 text-right">
                                {r.status !== "Matched" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      toast.success(
                                        r.status === "Missing in 2B"
                                          ? "Vendor notified to file GSTR-1 ✓"
                                          : r.status === "Missing in Books"
                                          ? "Added to books for ITC claim ✓"
                                          : "Flagged for review ✓"
                                      )
                                    }
                                  >
                                    {r.status === "Missing in 2B" ? "Chase vendor" : r.status === "Missing in Books" ? "Claim" : "Review"}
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
          </motion.div>
        )}
      </AnimatePresence>
    </FadeUp>
  );
}
