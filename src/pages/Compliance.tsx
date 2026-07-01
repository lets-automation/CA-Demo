import { useMemo, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  getDate,
  parseISO,
  subDays,
} from "date-fns";
import { toast } from "sonner";
import {
  CalendarDays,
  ListChecks,
  Settings2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Send,
} from "lucide-react";
import { motion } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/Avatar";
import { TypePill } from "@/components/TypePill";
import { StatusBadge, type Status } from "@/components/StatusBadge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  complianceTasks,
  getClientById,
  daysUntil,
  relativeDay,
  totals,
  TODAY,
  type ComplianceTask,
  type ComplianceStatus,
} from "@/data/mockData";

const statusDot: Record<ComplianceStatus, string> = {
  Filed: "bg-success",
  "In Progress": "bg-primary",
  "Pending Docs": "bg-warning",
  Overdue: "bg-danger",
  Upcoming: "bg-slate-400",
};

// statutory due-day hints rendered faintly in the calendar background
const statutory: Record<number, string> = {
  7: "TDS",
  11: "GSTR-1",
  20: "GSTR-3B",
};

function reminderNote(task: ComplianceTask): { icon: "done" | "scheduled"; text: string } {
  const d = daysUntil(task.dueDate);
  if (d < 0) return { icon: "done", text: "Client reminded — awaiting filing" };
  if (d <= 7) return { icon: "done", text: "Client reminded 7 days before" };
  return {
    icon: "scheduled",
    text: `Reminder scheduled for ${format(subDays(parseISO(task.dueDate), 7), "dd MMM")}`,
  };
}

function StatRow() {
  const stats = [
    { label: "Overdue", value: totals.overdueCount, icon: AlertTriangle, cls: "text-danger", bg: "bg-danger-soft" },
    { label: "Due this week", value: totals.deadlinesThisWeek, icon: Clock, cls: "text-warning", bg: "bg-warning-soft" },
    { label: "Filed this month", value: totals.filedThisMonth, icon: CheckCircle2, cls: "text-success", bg: "bg-success-soft" },
  ];
  return (
    <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((s) => (
        <FadeItem key={s.label}>
          <Card className="flex items-center gap-3 p-4">
            <span className={cn("grid size-10 place-items-center rounded-xl", s.bg, s.cls)}>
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
  );
}

function AutomationBanner() {
  return (
    <FadeItem className="mt-6">
      <Card className="overflow-hidden border-primary/15 bg-primary-soft/40">
        <CardContent className="flex flex-wrap items-center gap-5 p-6">
          <div className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Send className="size-6" />
            <motion.span
              className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-success text-[10px] text-white shadow"
              animate={{ y: [0, -4, 0], opacity: [1, 0.6, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              ✓
            </motion.span>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold text-ink">
              🤖 Munim auto-reminds every client 7 days, 3 days, and 1 day before their deadline
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Over WhatsApp + email — you did nothing. Reminders fire automatically for every GST,
              TDS, ITR and ROC obligation across all 24 clients.
            </p>
          </div>
          <Button variant="soft" onClick={() => toast.success("Reminder cadence: 7d · 3d · 1d (active)")}>
            View cadence
          </Button>
        </CardContent>
      </Card>
    </FadeItem>
  );
}

// --- Calendar view -----------------------------------------------------------
function CalendarView({ onPick }: { onPick: (key: string) => void }) {
  const monthKey = format(TODAY, "yyyy-MM");
  const todayKey = format(TODAY, "yyyy-MM-dd");

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(TODAY), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(TODAY), { weekStartsOn: 1 }),
      }),
    []
  );

  const byDay = useMemo(() => {
    const map: Record<string, ComplianceTask[]> = {};
    for (const t of complianceTasks) (map[t.dueDate] ??= []).push(t);
    return map;
  }, []);

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <Card className="p-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="font-display text-lg font-semibold text-ink">{format(TODAY, "MMMM yyyy")}</h3>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-danger" />Overdue</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-warning" />Pending</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" />In progress</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-success" />Filed</span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekdays.map((w) => (
          <div key={w} className="px-2 py-2 text-center text-xs font-semibold uppercase text-muted-foreground">
            {w}
          </div>
        ))}

        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const inMonth = format(day, "yyyy-MM") === monthKey;
          const isToday = key === todayKey;
          const tasks = byDay[key] ?? [];
          const stat = statutory[getDate(day)];

          return (
            <button
              key={key}
              disabled={tasks.length === 0}
              onClick={() => onPick(key)}
              className={cn(
                "relative flex min-h-[88px] flex-col rounded-xl border p-2 text-left transition-colors",
                inMonth ? "border-border bg-card" : "border-transparent bg-muted/30 text-muted-foreground",
                tasks.length > 0 && "hover:border-primary/40 hover:bg-primary-soft/30",
                isToday && "border-primary bg-primary-soft/40 ring-1 ring-primary"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "text-sm font-medium tabular",
                    isToday && "grid size-6 place-items-center rounded-full bg-primary text-primary-foreground"
                  )}
                >
                  {getDate(day)}
                </span>
                {inMonth && stat && (
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground/45">
                    {stat}
                  </span>
                )}
              </div>

              {tasks.length > 0 && (
                <div className="mt-auto flex flex-wrap items-center gap-1 pt-1">
                  {tasks.slice(0, 4).map((t) => (
                    <span key={t.id} className={cn("size-2 rounded-full", statusDot[t.status])} />
                  ))}
                  {tasks.length > 4 && (
                    <span className="text-[10px] font-medium text-muted-foreground">+{tasks.length - 4}</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

// --- Timeline view -----------------------------------------------------------
function TimelineView() {
  const groups = useMemo(() => {
    const pending = complianceTasks.filter((t) => t.status !== "Filed");
    const bucket = (label: string, test: (d: number) => boolean) => ({
      label,
      tasks: pending
        .filter((t) => test(daysUntil(t.dueDate)))
        .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate)),
    });
    return [
      bucket("Overdue", (d) => d < 0),
      bucket("This week", (d) => d >= 0 && d <= 7),
      bucket("Next week", (d) => d > 7 && d <= 14),
      bucket("Later", (d) => d > 14),
    ].filter((g) => g.tasks.length > 0);
  }, []);

  const groupTint: Record<string, string> = {
    Overdue: "text-danger",
    "This week": "text-warning",
    "Next week": "text-primary",
    Later: "text-muted-foreground",
  };

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <div key={g.label}>
          <div className="mb-2 flex items-center gap-2">
            <h3 className={cn("font-display text-sm font-semibold uppercase tracking-wide", groupTint[g.label])}>
              {g.label}
            </h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {g.tasks.length}
            </span>
          </div>
          <Card>
            <CardContent className="space-y-1 p-3">
              {g.tasks.map((t) => {
                const client = getClientById(t.clientId)!;
                const note = reminderNote(t);
                const overdue = t.status === "Overdue";
                return (
                  <div
                    key={t.id}
                    className={cn(
                      "flex flex-wrap items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/40",
                      overdue && "bg-danger-soft/30"
                    )}
                  >
                    <Avatar initials={client.avatarInitials} seed={client.id} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-ink">{client.name}</span>
                        <TypePill type={t.type} />
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        {note.icon === "done" ? "✓" : "⏳"} {note.text}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "text-xs font-medium tabular",
                        overdue ? "text-danger" : "text-muted-foreground"
                      )}
                    >
                      {relativeDay(t.dueDate)}
                    </span>
                    <StatusBadge status={t.status as Status} />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

// --- Page --------------------------------------------------------------------
export default function Compliance() {
  const [view, setView] = useState<"calendar" | "timeline">("calendar");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const dayTasks = selectedKey
    ? complianceTasks.filter((t) => t.dueDate === selectedKey)
    : [];

  return (
    <FadeUp>
      <PageHeader
        title="Compliance Calendar"
        subtitle="Every GST, TDS, ITR & ROC deadline across all clients — tracked automatically."
        action={
          <Button variant="outline" onClick={() => toast.success("Auto-reminder settings opened")}>
            <Settings2 className="size-4" /> Auto-reminder settings
          </Button>
        }
      />

      <StatRow />

      {/* View toggle */}
      <FadeItem className="mb-4 flex items-center justify-between">
        <div className="flex items-center rounded-xl border border-border bg-card p-0.5">
          {([
            { v: "calendar", label: "Calendar", icon: CalendarDays },
            { v: "timeline", label: "Timeline", icon: ListChecks },
          ] as const).map((opt) => (
            <button
              key={opt.v}
              onClick={() => setView(opt.v)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                view === opt.v ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-ink"
              )}
            >
              <opt.icon className="size-4" /> {opt.label}
            </button>
          ))}
        </div>
      </FadeItem>

      <FadeItem>{view === "calendar" ? <CalendarView onPick={setSelectedKey} /> : <TimelineView />}</FadeItem>

      <AutomationBanner />

      {/* Day detail side panel */}
      <Sheet open={selectedKey !== null} onOpenChange={(o) => !o && setSelectedKey(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedKey ? format(parseISO(selectedKey), "EEEE, dd MMM yyyy") : ""}
            </SheetTitle>
            <SheetDescription>
              {dayTasks.length} deadline{dayTasks.length === 1 ? "" : "s"} due this day
            </SheetDescription>
          </SheetHeader>

          <div className="-mr-2 flex-1 space-y-2 overflow-y-auto pr-2 scrollbar-slim">
            {dayTasks.map((t) => {
              const client = getClientById(t.clientId)!;
              const note = reminderNote(t);
              return (
                <div key={t.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center gap-3">
                    <Avatar initials={client.avatarInitials} seed={client.id} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">{client.name}</div>
                      <div className="text-xs text-muted-foreground">{t.period} · {t.assignedTo}</div>
                    </div>
                    <TypePill type={t.type} />
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                    <StatusBadge status={t.status as Status} />
                    <span className="text-xs text-muted-foreground">
                      {note.icon === "done" ? "✓" : "⏳"} {note.text}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={() => toast.success("Reminders re-sent for this day ✓")}>
            <Send className="size-4" /> Send reminders for this day
          </Button>
        </SheetContent>
      </Sheet>
    </FadeUp>
  );
}
