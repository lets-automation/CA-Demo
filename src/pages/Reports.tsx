import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Percent,
  ChevronDown,
  LineChart as LineChartIcon,
  Sparkles,
  FileDown,
  Mail,
  Receipt,
  MessageCircle,
  Building2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { clients, patelPnL, formatINR, formatINRCompact } from "@/data/mockData";
import { addActivity } from "@/store/activity";

const advisoryClients = clients.filter((c) => c.services.includes("Advisory"));
const DONUT_COLORS = ["#475569", "#0F766E", "#0D9488", "#B45309", "#BE123C", "#94A3B8"];

const opexTotal = (q: (typeof patelPnL)[number]) => q.expenses.reduce((s, e) => s + e.amount, 0);
const expensesTotal = (q: (typeof patelPnL)[number]) => q.cogs + opexTotal(q);

type Phase = "idle" | "generating" | "ready";

function pctChange(cur: number, prev: number) {
  return ((cur - prev) / prev) * 100;
}

function Delta({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span className={cn("text-xs font-medium", positive ? "text-success" : "text-danger")}>
      {positive ? "▲" : "▼"} {Math.abs(value).toFixed(1)}% QoQ
    </span>
  );
}

export default function Reports() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [client, setClient] = useState(advisoryClients.find((c) => c.id === "c1") ?? advisoryClients[0]);
  const [qIndex, setQIndex] = useState(3); // Q4 default

  const q = patelPnL[qIndex];
  const prev = qIndex > 0 ? patelPnL[qIndex - 1] : undefined;

  const generate = () => {
    setPhase("generating");
    setTimeout(() => {
      setPhase("ready");
      addActivity("📊", `Quarterly P&L generated for ${client.name} (${q.quarter})`, "Reports");
    }, 1200);
  };

  // chart datasets
  const quarterData = patelPnL.map((qq) => ({
    quarter: qq.quarter.replace(" FY25-26", ""),
    Revenue: qq.revenue,
    Expenses: expensesTotal(qq),
    Profit: qq.netProfit,
  }));

  const donutData = useMemo(
    () => [{ name: "COGS", value: q.cogs }, ...q.expenses.map((e) => ({ name: e.category, value: e.amount }))],
    [q]
  );

  const grossProfit = q.revenue - q.cogs;
  const grossMargin = (grossProfit / q.revenue) * 100;
  const netMargin = (q.netProfit / q.revenue) * 100;

  // advisory insights (data-driven where possible)
  const insights = useMemo(() => {
    const items: { icon: typeof TrendingUp; text: string; tone: "warn" | "good" | "info" }[] = [];
    if (prev) {
      const mk = q.expenses.find((e) => e.category === "Marketing")?.amount ?? 0;
      const pmk = prev.expenses.find((e) => e.category === "Marketing")?.amount ?? mk;
      const mkQoQ = pctChange(mk, pmk);
      const revQoQ = pctChange(q.revenue, prev.revenue);
      items.push({
        icon: TrendingUp,
        tone: "warn",
        text: `Marketing spend up ${mkQoQ.toFixed(0)}% QoQ but revenue up only ${revQoQ.toFixed(0)}% — review campaign ROI.`,
      });
    }
    items.push({
      icon: Percent,
      tone: "good",
      text: `Gross margin improved to ${grossMargin.toFixed(0)}% — the recent pricing change is working.`,
    });
    items.push({
      icon: Receipt,
      tone: "info",
      text: `GST input credit ₹1.2L unclaimed — recover before year-end to lift cash flow.`,
    });
    if (prev) {
      const npQoQ = pctChange(q.netProfit, prev.netProfit);
      items.push({
        icon: LineChartIcon,
        tone: "good",
        text: `Net profit ${npQoQ >= 0 ? "grew" : "fell"} ${Math.abs(npQoQ).toFixed(0)}% QoQ — ${qIndex === 3 ? "strongest quarter this year" : "keep the momentum"}.`,
      });
    }
    return items;
  }, [q, prev, grossMargin, qIndex]);

  return (
    <FadeUp>
      <PageHeader
        title="Reports & Advisory"
        subtitle="Auto-generated quarterly P&L plus AI insights you can bill as advisory."
        action={
          <div className="flex items-center gap-2">
            {/* client selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Building2 className="size-4" /> {client.name}
                  <ChevronDown className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto scrollbar-slim">
                <DropdownMenuLabel>Advisory clients</DropdownMenuLabel>
                {advisoryClients.map((c) => (
                  <DropdownMenuItem key={c.id} onSelect={() => setClient(c)}>
                    {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={generate}>
              <Sparkles className="size-4" /> Generate P&L
            </Button>
          </div>
        }
      />

      {/* period selector */}
      <FadeItem className="mb-5 flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Period:</span>
        <div className="flex items-center rounded-xl border border-border bg-card p-0.5">
          {patelPnL.map((qq, i) => (
            <button
              key={qq.quarter}
              onClick={() => setQIndex(i)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                i === qIndex ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-ink"
              )}
            >
              {qq.quarter.replace(" FY25-26", "")}
            </button>
          ))}
          <span className="px-2 text-xs text-muted-foreground">FY 25-26</span>
        </div>
      </FadeItem>

      <AnimatePresence mode="wait">
        {/* IDLE */}
        {phase === "idle" && (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card className="flex flex-col items-center gap-4 py-20 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary">
                <LineChartIcon className="size-7" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  Generate {client.name}'s P&L
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Munim builds the statement from accounting data and drafts advisory insights.
                </p>
              </div>
              <Button size="lg" onClick={generate}>
                <Sparkles className="size-4" /> Generate P&L for {q.quarter.replace(" FY25-26", "")}
              </Button>
            </Card>
          </motion.div>
        )}

        {/* GENERATING */}
        {phase === "generating" && (
          <motion.div key="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card className="flex flex-col items-center gap-4 py-24 text-center">
              <motion.span
                className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Sparkles className="size-7" />
              </motion.span>
              <div className="font-display text-base font-semibold text-ink">Generating from accounting data…</div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="size-2 rounded-full bg-primary"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* READY */}
        {phase === "ready" && (
          <motion.div key="ready" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* KPI row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Revenue", value: formatINR(q.revenue), icon: IndianRupee, accent: "bg-primary-soft text-primary", delta: prev && pctChange(q.revenue, prev.revenue) },
                { label: "Expenses", value: formatINR(expensesTotal(q)), icon: Wallet, accent: "bg-warning-soft text-warning", delta: prev && pctChange(expensesTotal(q), expensesTotal(prev)) },
                { label: "Net Profit", value: formatINR(q.netProfit), icon: TrendingUp, accent: "bg-success-soft text-success", delta: prev && pctChange(q.netProfit, prev.netProfit) },
                { label: "Profit Margin", value: `${netMargin.toFixed(1)}%`, icon: Percent, accent: "bg-primary-soft text-primary", delta: prev && (netMargin - (prev.netProfit / prev.revenue) * 100) },
              ].map((k) => (
                <Card key={k.label} className="p-5">
                  <div className="flex items-start justify-between">
                    <span className="text-sm font-medium text-muted-foreground">{k.label}</span>
                    <span className={cn("grid size-9 place-items-center rounded-xl", k.accent)}>
                      <k.icon className="size-4.5" />
                    </span>
                  </div>
                  <div className="mt-3 font-display text-2xl font-semibold tabular text-ink">{k.value}</div>
                  {typeof k.delta === "number" && <div className="mt-1"><Delta value={k.delta} /></div>}
                </Card>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle>Revenue vs Expenses</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={quarterData} margin={{ left: -8, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
                      <XAxis dataKey="quarter" tickLine={false} axisLine={false} tick={{ fill: "#5B6472", fontSize: 12 }} />
                      <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "#5B6472", fontSize: 12 }} tickFormatter={(v) => formatINRCompact(v as number)} />
                      <Tooltip
                        cursor={{ fill: "rgba(15,118,110,.05)" }}
                        contentStyle={{ borderRadius: 12, border: "1px solid #ECEAE4", fontSize: 12 }}
                        formatter={(v: number) => formatINR(v)}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="Revenue" fill="#0F766E" radius={[6, 6, 0, 0]} maxBarSize={28} />
                      <Bar dataKey="Expenses" fill="#B45309" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Expense Breakdown</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2} stroke="none">
                        {donutData.map((_, i) => (
                          <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #ECEAE4", fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle>Net Profit Trend</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={quarterData} margin={{ left: -8, right: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
                    <XAxis dataKey="quarter" tickLine={false} axisLine={false} tick={{ fill: "#5B6472", fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "#5B6472", fontSize: 12 }} tickFormatter={(v) => formatINRCompact(v as number)} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #ECEAE4", fontSize: 12 }} formatter={(v: number) => formatINR(v)} />
                    <Line type="monotone" dataKey="Profit" stroke="#047857" strokeWidth={2.5} dot={{ r: 4, fill: "#047857" }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* P&L statement + advisory */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Profit &amp; Loss Statement</CardTitle>
                  <p className="text-xs text-muted-foreground">{client.name} · {q.quarter}</p>
                </CardHeader>
                <CardContent>
                  <table className="w-full text-sm">
                    <tbody>
                      <StatementRow label="Revenue" value={q.revenue} strong />
                      <StatementRow label="Less: Cost of Goods Sold" value={-q.cogs} />
                      <StatementRow label="Gross Profit" value={grossProfit} strong subtle />
                      <tr><td colSpan={2} className="pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/70">Operating Expenses</td></tr>
                      {q.expenses.map((e) => (
                        <StatementRow key={e.category} label={e.category} value={-e.amount} indent />
                      ))}
                      <StatementRow label="Total Operating Expenses" value={-opexTotal(q)} subtle />
                      <StatementRow label="Net Profit" value={q.netProfit} strong highlight />
                      <tr className="text-xs text-muted-foreground">
                        <td className="py-2">Net Profit Margin</td>
                        <td className="py-2 text-right tabular">{netMargin.toFixed(1)}%</td>
                      </tr>
                    </tbody>
                  </table>
                </CardContent>
              </Card>

              <Card className="border-primary/15 bg-primary-soft/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" /> 🤖 AI Advisory Insights
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Turn compliance into advisory revenue — Munim drafts the insights, you bill for the advice.
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {insights.map((ins, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3">
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-lg",
                          ins.tone === "warn" ? "bg-warning-soft text-warning" : ins.tone === "good" ? "bg-success-soft text-success" : "bg-primary-soft text-primary"
                        )}
                      >
                        <ins.icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] leading-snug text-ink">{ins.text}</p>
                        <button
                          onClick={() => toast.success("Added to client advisory note ✓")}
                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                        >
                          <MessageCircle className="size-3" /> Discuss with client
                        </button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* export actions */}
            <FadeItem className="flex flex-wrap items-center gap-3">
              <Button onClick={() => { addActivity("📄", `P&L report exported for ${client.name} (${q.quarter})`, "Reports"); toast.success("P&L exported as PDF ✓"); }}>
                <FileDown className="size-4" /> Export PDF
              </Button>
              <Button variant="outline" onClick={() => toast.success(`P&L emailed to ${client.name} ✓`)}>
                <Mail className="size-4" /> Email to client
              </Button>
            </FadeItem>
          </motion.div>
        )}
      </AnimatePresence>
    </FadeUp>
  );
}

function StatementRow({
  label,
  value,
  strong,
  subtle,
  indent,
  highlight,
}: {
  label: string;
  value: number;
  strong?: boolean;
  subtle?: boolean;
  indent?: boolean;
  highlight?: boolean;
}) {
  const negative = value < 0;
  return (
    <tr
      className={cn(
        "border-b border-border/50",
        subtle && "bg-muted/30",
        highlight && "bg-primary-soft/40"
      )}
    >
      <td className={cn("py-2.5", indent && "pl-4", strong ? "font-semibold text-ink" : "text-muted-foreground")}>
        {label}
      </td>
      <td
        className={cn(
          "py-2.5 text-right tabular",
          strong ? "font-display text-base font-semibold text-ink" : "text-ink",
          negative && !strong && "text-muted-foreground"
        )}
      >
        {negative ? `(${formatINR(-value).replace("₹", "₹")})` : formatINR(value)}
      </td>
    </tr>
  );
}
