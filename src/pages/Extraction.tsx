import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ScanLine,
  UploadCloud,
  CheckCircle2,
  Clock,
  Zap,
  RotateCcw,
  ChevronDown,
  Building2,
  Send,
  FileSpreadsheet,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { clients, formatINR } from "@/data/mockData";
import { addActivity } from "@/store/activity";

// --- sample bills (numbers add up exactly) -----------------------------------
interface Bill {
  id: string;
  vendor: string;
  gstin: string;
  invoiceNo: string;
  date: string;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
}

const SAMPLE_BILLS: Bill[] = [
  { id: "b1", vendor: "Gujarat Cotton Mills", gstin: "24AAACG4821F1Z5", invoiceNo: "GCM/26-27/0421", date: "28 May 2026", taxable: 120000, cgst: 10800, sgst: 10800, igst: 0 },
  { id: "b2", vendor: "Reliable Packaging Co.", gstin: "24AABCR5567H1Z2", invoiceNo: "RPC-2026-558", date: "30 May 2026", taxable: 75000, cgst: 4500, sgst: 4500, igst: 0 },
  { id: "b3", vendor: "Speed Logistics Pvt Ltd", gstin: "27AADCS9012K1Z8", invoiceNo: "SL/INV/1209", date: "31 May 2026", taxable: 50000, cgst: 0, sgst: 0, igst: 9000 },
];

const billTotal = (b: Bill) => b.taxable + b.cgst + b.sgst + b.igst;
const GRAND_TOTAL = SAMPLE_BILLS.reduce((s, b) => s + billTotal(b), 0);

const STAGES = ["Reading document…", "Detecting GSTIN…", "Extracting line items…", "Validating totals…"];

type Phase = "idle" | "processing" | "done";

// --- a faux bill thumbnail ---------------------------------------------------
function BillThumb({ bill, scanning }: { bill: Bill; scanning: boolean }) {
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-white p-3 shadow-sm">
      <div className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Tax Invoice</div>
      <div className="mt-1 truncate text-[11px] font-semibold text-ink">{bill.vendor}</div>
      <div className="mt-0.5 truncate font-mono text-[8px] text-muted-foreground">{bill.gstin}</div>
      <div className="mt-2 space-y-1">
        {[8, 6, 7, 5, 6].map((w, i) => (
          <div key={i} className="h-1 rounded bg-muted" style={{ width: `${w * 10}%` }} />
        ))}
      </div>
      <div className="absolute inset-x-3 bottom-3 space-y-1">
        <div className="h-1 w-1/2 rounded bg-muted" />
        <div className="h-1.5 w-2/3 rounded bg-primary/30" />
      </div>

      {scanning && (
        <>
          <motion.div
            className="absolute inset-x-0 h-8 bg-gradient-to-b from-primary/0 via-primary/25 to-primary/0"
            initial={{ top: "-10%" }}
            animate={{ top: ["-10%", "100%"] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-x-0 h-0.5 bg-primary shadow-[0_0_8px_2px_rgba(15,118,110,.5)]"
            initial={{ top: "-10%" }}
            animate={{ top: ["-10%", "100%"] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
          />
        </>
      )}
    </div>
  );
}

function ConfidenceChip({ value = 99 }: { value?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-success-soft px-1 py-0.5 text-[10px] font-semibold text-success">
      <CheckCircle2 className="size-2.5" /> {value}%
    </span>
  );
}

function ExtractedTable({ bill }: { bill: Bill }) {
  const rows: { label: string; value: string; conf: number; num?: boolean; strong?: boolean; mono?: boolean }[] = [
    { label: "Vendor", value: bill.vendor, conf: 99 },
    { label: "GSTIN", value: bill.gstin, conf: 99, mono: true },
    { label: "Invoice No", value: bill.invoiceNo, conf: 98, mono: true },
    { label: "Date", value: bill.date, conf: 99 },
    { label: "Taxable Value", value: formatINR(bill.taxable), conf: 99, num: true },
    { label: "CGST", value: bill.cgst ? formatINR(bill.cgst) : "—", conf: 99, num: true },
    { label: "SGST", value: bill.sgst ? formatINR(bill.sgst) : "—", conf: 99, num: true },
    { label: "IGST", value: bill.igst ? formatINR(bill.igst) : "—", conf: 99, num: true },
    { label: "Total", value: formatINR(billTotal(bill)), conf: 99, num: true, strong: true },
  ];
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-primary">
            <Building2 className="size-4" />
          </span>
          <span className="text-sm font-semibold text-ink">{bill.vendor}</span>
        </div>
        <Badge variant="success">
          <CheckCircle2 className="size-3" /> Matched
        </Badge>
      </div>
      <CardContent className="p-2">
        <table className="w-full text-sm">
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className={cn("border-b border-border/50 last:border-0", r.strong && "bg-primary-soft/30")}>
                <td className="px-2 py-2 text-muted-foreground">{r.label}</td>
                <td
                  className={cn(
                    "px-2 py-2 text-right",
                    r.num && "tabular",
                    r.mono && "font-mono text-xs",
                    r.strong ? "font-display text-base font-semibold text-ink" : "font-medium text-ink"
                  )}
                >
                  {r.value}
                </td>
                <td className="w-12 px-2 py-2 text-right">
                  <ConfidenceChip value={r.conf} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export default function Extraction() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [stage, setStage] = useState(0);
  const [assigned, setAssigned] = useState("Patel Textiles Pvt Ltd");

  const run = () => {
    setStage(0);
    setPhase("processing");
  };

  useEffect(() => {
    if (phase !== "processing") return;
    if (stage < STAGES.length - 1) {
      const id = setTimeout(() => setStage((s) => s + 1), 650);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => setPhase("done"), 850);
    return () => clearTimeout(id);
  }, [phase, stage]);

  useEffect(() => {
    if (phase === "done") {
      addActivity("📑", `Extracted ${SAMPLE_BILLS.length} bills (${formatINR(GRAND_TOTAL)}) — auto-matched to ${assigned}`, "Extraction");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    run();
  };

  return (
    <FadeUp>
      <PageHeader
        title="AI Invoice Extraction"
        subtitle="Drop bills & invoices — Munim reads them in seconds."
        action={
          phase === "done" && (
            <Button variant="outline" onClick={() => setPhase("idle")}>
              <RotateCcw className="size-4" /> Start over
            </Button>
          )
        }
      />

      {/* IDLE — drop zone */}
      {phase === "idle" && (
        <FadeItem>
          <div
            onClick={run}
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/30 bg-primary-soft/20 px-6 py-20 text-center transition-colors hover:border-primary/50 hover:bg-primary-soft/40"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="grid size-16 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-soft"
            >
              <UploadCloud className="size-8" />
            </motion.div>
            <h3 className="mt-5 font-display text-xl font-semibold text-ink">
              Drag & drop bills here
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              PDFs, photos, or scans. Munim reads vendor, GSTIN, line items & taxes — and matches
              them to the right client automatically.
            </p>
            <Button className="mt-6" size="lg" onClick={(e) => { e.stopPropagation(); run(); }}>
              <ScanLine className="size-4" /> Try with sample bills
            </Button>
          </div>
        </FadeItem>
      )}

      {/* PROCESSING — scan animation */}
      {phase === "processing" && (
        <FadeItem>
          <Card className="p-8">
            <div className="mx-auto grid max-w-md grid-cols-3 gap-4">
              {SAMPLE_BILLS.map((b) => (
                <BillThumb key={b.id} bill={b} scanning />
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles className="size-4 animate-pulse" />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={stage}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="font-display text-base font-semibold"
                  >
                    {STAGES[stage]}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="mt-4 flex gap-1.5">
                {STAGES.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      i <= stage ? "w-8 bg-primary" : "w-4 bg-muted"
                    )}
                  />
                ))}
              </div>
            </div>
          </Card>
        </FadeItem>
      )}

      {/* DONE — reveal */}
      {phase === "done" && (
        <div className="space-y-6">
          {/* summary bar */}
          <FadeItem>
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 border-b border-border bg-success-soft/40 px-6 py-4">
                <CheckCircle2 className="size-6 text-success" />
                <span className="font-display text-base font-semibold text-ink">
                  {SAMPLE_BILLS.length} bills processed in 4.2 seconds · {formatINR(GRAND_TOTAL)} total · 100% auto-matched to {assigned}
                </span>
              </div>
              <CardContent className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-xl border border-border p-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-danger-soft text-danger">
                    <Clock className="size-5" />
                  </span>
                  <div>
                    <div className="text-xs text-muted-foreground">Manual entry</div>
                    <div className="font-display text-lg font-semibold text-ink">~25 min</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-border p-4">
                  <span className="grid size-10 place-items-center rounded-xl bg-success-soft text-success">
                    <Zap className="size-5" />
                  </span>
                  <div>
                    <div className="text-xs text-muted-foreground">With Munim</div>
                    <div className="font-display text-lg font-semibold text-ink">4 seconds</div>
                  </div>
                </div>
                <div className="flex items-center justify-center rounded-xl bg-primary-soft/60 p-4 text-center">
                  <div>
                    <div className="text-xs font-medium text-primary">Time saved</div>
                    <div className="font-display text-2xl font-semibold text-primary">~99%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeItem>

          {/* per-bill tables */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {SAMPLE_BILLS.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.12 }}
              >
                <ExtractedTable bill={b} />
              </motion.div>
            ))}
          </div>

          {/* actions */}
          <FadeItem className="flex flex-wrap items-center gap-3">
            <Button
              onClick={() => {
                addActivity("📤", `Pushed ${SAMPLE_BILLS.length} bills to accounting for ${assigned}`, "Extraction");
                toast.success("Pushed to accounting ✓");
              }}
            >
              <Send className="size-4" /> Push to accounting
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Building2 className="size-4" /> Assign to {assigned.split(" ").slice(0, 2).join(" ")}
                  <ChevronDown className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="max-h-72 overflow-y-auto scrollbar-slim">
                <DropdownMenuLabel>Assign to client</DropdownMenuLabel>
                {clients.map((c) => (
                  <DropdownMenuItem
                    key={c.id}
                    onSelect={() => {
                      setAssigned(c.name);
                      toast.success(`Bills assigned to ${c.name} ✓`);
                    }}
                  >
                    {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" onClick={() => toast.success("Exported to Tally / Excel ✓")}>
              <FileSpreadsheet className="size-4" /> Export to Tally/Excel
            </Button>
          </FadeItem>
        </div>
      )}
    </FadeUp>
  );
}
