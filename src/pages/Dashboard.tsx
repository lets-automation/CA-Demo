import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Users,
  CalendarClock,
  FileClock,
  IndianRupee,
  ArrowRight,
  Send,
  ScanLine,
  LineChart as LineChartIcon,
  UserPlus,
  BellRing,
} from "lucide-react";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { KpiCard } from "@/components/KpiCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/Avatar";
import { TypePill } from "@/components/TypePill";
import { StatusBadge, type Status } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";
import {
  complianceTasks,
  filingProgress,
  formatINR,
  formatINRCompact,
  getClientById,
  relativeDay,
  totals,
  patelMonthlyRevenue,
} from "@/data/mockData";
import { useActivity } from "@/store/activity";

// --- Upcoming deadlines (overdue first, then soonest) ------------------------
function UpcomingDeadlines() {
  const rows = [...complianceTasks]
    .filter((t) => t.status !== "Filed")
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))
    .slice(0, 6);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Upcoming Deadlines</CardTitle>
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link to="/compliance">
            View all <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-1 pt-0">
        {rows.map((t) => {
          const client = getClientById(t.clientId)!;
          const overdue = t.status === "Overdue";
          return (
            <div
              key={t.id}
              className={cn(
                "flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/50",
                overdue && "bg-danger-soft/40"
              )}
            >
              <Avatar initials={client.avatarInitials} seed={client.id} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink">
                    {client.name}
                  </span>
                  <TypePill type={t.type} />
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{t.period}</span>
                  <span className="text-border">•</span>
                  <span className="inline-flex items-center gap-1">
                    <BellRing className="size-3" />
                    Auto-reminder scheduled
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={t.status as Status} />
                <span
                  className={cn(
                    "text-xs font-medium tabular",
                    overdue ? "text-danger" : "text-muted-foreground"
                  )}
                >
                  {relativeDay(t.dueDate)}
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

// --- Filing progress ---------------------------------------------------------
function FilingProgress() {
  const { total, filed, inProgress, pendingDocs, overdue, upcoming } = filingProgress;
  const pct = Math.round((filed / total) * 100);

  const segments = [
    { label: "Filed", value: filed, cls: "bg-success" },
    { label: "In Progress", value: inProgress, cls: "bg-primary" },
    { label: "Pending Docs", value: pendingDocs, cls: "bg-warning" },
    { label: "Overdue", value: overdue, cls: "bg-danger" },
    { label: "Upcoming", value: upcoming, cls: "bg-slate-400" },
  ];

  return (
    <Card>
      <CardHeader className="flex-row items-end justify-between space-y-0">
        <CardTitle>This Month's Filing Progress</CardTitle>
        <span className="font-display text-sm font-semibold text-muted-foreground">
          <span className="text-ink">{filed}</span> of {total} filings
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* stacked progress bar */}
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
          {segments.map((s) => (
            <div
              key={s.label}
              className={cn(s.cls, "h-full")}
              style={{ width: `${(s.value / total) * 100}%` }}
            />
          ))}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-semibold tabular text-ink">{pct}%</span>
          <span className="text-sm text-muted-foreground">complete this cycle</span>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
          {segments.map((s) => (
            <div key={s.label} className="flex items-center gap-2 text-xs">
              <span className={cn("size-2.5 rounded-full", s.cls)} />
              <span className="text-muted-foreground">{s.label}</span>
              <span className="ml-auto font-medium tabular text-ink">{s.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// --- AI Activity live feed ---------------------------------------------------
function AiActivity() {
  const events = useActivity(); // live, app-wide feed
  const [items, setItems] = useState(events);

  // Re-sync whenever a real event is added anywhere in the app.
  useEffect(() => {
    setItems(events);
  }, [events]);

  // Gentle rotation every 6s so it always feels alive.
  useEffect(() => {
    const id = setInterval(() => {
      setItems((prev) => {
        if (prev.length < 2) return prev;
        const next = [...prev];
        const last = next.pop();
        if (last) next.unshift(last);
        return next;
      });
    }, 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          🤖 AI Activity
        </CardTitle>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-pulse-dot rounded-full bg-success" />
          </span>
          Automations running
        </span>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-1">
          {items.slice(0, 7).map((e) => (
            <li
              key={e.id}
              className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/50"
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-sm">
                {e.icon}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] leading-snug text-ink">{e.text}</p>
                <span className="text-[11px] text-muted-foreground">{e.timeAgo}</span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// --- Quick actions -----------------------------------------------------------
function QuickActions() {
  const actions = [
    { label: "Send doc checklist", icon: Send, to: "/documents" },
    { label: "Run invoice extraction", icon: ScanLine, to: "/extraction" },
    { label: "Generate P&L", icon: LineChartIcon, to: "/reports" },
    { label: "Add client", icon: UserPlus, to: "/clients" },
  ];
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        {actions.map((a) => (
          <Button
            key={a.label}
            asChild
            variant="outline"
            className="h-auto flex-col items-start gap-2 px-3 py-3 text-left"
          >
            <Link to={a.to}>
              <a.icon className="size-4 text-primary" />
              <span className="text-xs font-medium leading-tight">{a.label}</span>
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

// --- Revenue chart -----------------------------------------------------------
function RevenueChart() {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>Revenue vs Last Year</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Patel Textiles · trailing 12 months
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-full bg-primary" /> This year
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-full bg-slate-300" /> Last year
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={patelMonthlyRevenue} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F766E" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#0F766E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE4" vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5B6472", fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fill: "#5B6472", fontSize: 12 }}
              tickFormatter={(v) => formatINRCompact(v as number)}
            />
            <Tooltip
              cursor={{ stroke: "#ECEAE4" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #ECEAE4",
                boxShadow: "0 8px 24px rgba(11,18,33,.08)",
                fontSize: 12,
              }}
              formatter={(v: number, name) => [
                formatINR(v),
                name === "revenue" ? "This year" : "Last year",
              ]}
            />
            <Area
              type="monotone"
              dataKey="lastYear"
              stroke="#CBD5E1"
              strokeWidth={2}
              fill="none"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#0F766E"
              strokeWidth={2.5}
              fill="url(#revFill)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

// --- Page --------------------------------------------------------------------
export default function Dashboard() {
  return (
    <FadeUp>
      <PageHeader
        title={<>Good morning, CA Rajesh 👋</>}
        subtitle={`Here's your practice at a glance — ${totals.deadlinesThisWeek} deadlines this week, all under control.`}
      />

      {/* KPI row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active Clients"
          value={totals.clientCount}
          icon={Users}
          accent="primary"
          delta={{ value: "+3 this quarter", positive: true }}
        />
        <KpiCard
          label="Deadlines This Week"
          value={totals.deadlinesThisWeek}
          icon={CalendarClock}
          accent="warning"
          delta={{ value: `${totals.overdueCount} overdue`, positive: false }}
        />
        <Link to="/documents" className="block">
          <KpiCard
            label="Documents Pending"
            value={totals.docsPending}
            icon={FileClock}
            accent="primary"
            delta={{ value: `${totals.docsAutoFiled} auto-filed`, positive: true }}
          />
        </Link>
        <Link to="/fees" className="block">
          <KpiCard
            label="Fees Outstanding"
            value={totals.feesOutstanding}
            format={formatINR}
            icon={IndianRupee}
            accent="danger"
            delta={{ value: "4 invoices overdue", positive: false }}
          />
        </Link>
      </div>

      {/* Two-column main area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <FadeItem>
            <UpcomingDeadlines />
          </FadeItem>
          <FadeItem>
            <FilingProgress />
          </FadeItem>
        </div>
        <div className="space-y-6">
          <FadeItem>
            <AiActivity />
          </FadeItem>
          <FadeItem>
            <QuickActions />
          </FadeItem>
        </div>
      </div>

      {/* Revenue chart */}
      <FadeItem className="mt-6">
        <RevenueChart />
      </FadeItem>
    </FadeUp>
  );
}
