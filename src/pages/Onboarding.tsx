import { useState } from "react";
import { format, parseISO, addDays } from "date-fns";
import { toast } from "sonner";
import {
  Plus,
  CheckCircle2,
  Clock,
  Send,
  ShieldCheck,
  FileText,
  PenLine,
  Rocket,
  Building2,
  Zap,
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
import {
  onboardStages,
  prospectsByStage,
  formatINR,
  type OnboardStage,
  type Prospect,
} from "@/data/mockData";
import { addActivity } from "@/store/activity";

const stageMeta: Record<OnboardStage, { label: string; dot: string }> = {
  Invited: { label: "Invited", dot: "bg-slate-400" },
  "KYC Collected": { label: "KYC Collected", dot: "bg-warning" },
  "Docs Received": { label: "Docs Received", dot: "bg-primary" },
  "Engagement Letter Sent": { label: "Engagement Letter Sent", dot: "bg-warning" },
  Signed: { label: "Signed ✓ (Active)", dot: "bg-success" },
};

const stageIndex = (s: OnboardStage) => onboardStages.indexOf(s);
const fmt = (iso: string) => format(parseISO(iso), "dd MMM");

// --- KYC validation chip -----------------------------------------------------
function ValidChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded bg-success-soft px-1.5 py-0.5 text-[10px] font-semibold text-success">
      <CheckCircle2 className="size-2.5" /> {label} verified
    </span>
  );
}

// --- the stepper detail ------------------------------------------------------
function StepperDetail({ prospect }: { prospect: Prospect }) {
  const idx = stageIndex(prospect.stage);
  const signed = prospect.stage === "Signed";

  // step done if its required stage is reached
  const steps = [
    {
      key: "invite",
      title: "Invite sent",
      icon: Send,
      done: idx >= 0,
      date: prospect.invitedDate,
      body: (
        <p className="text-xs text-muted-foreground">
          Onboarding link sent to {prospect.contactName} via WhatsApp + email.
        </p>
      ),
    },
    {
      key: "kyc",
      title: "KYC captured",
      icon: ShieldCheck,
      done: idx >= 1,
      date: format(addDays(parseISO(prospect.invitedDate), 1), "yyyy-MM-dd"),
      body: (
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <Field label="Name" value={prospect.contactName} />
          <Field label="Constitution" value={prospect.constitution} />
          <div>
            <div className="text-[10px] font-semibold uppercase text-muted-foreground/70">PAN</div>
            <div className="font-mono text-ink">{prospect.kyc.pan}</div>
            {idx >= 1 && <div className="mt-0.5"><ValidChip label="PAN" /></div>}
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase text-muted-foreground/70">GSTIN</div>
            <div className="font-mono text-ink">{prospect.kyc.gstin}</div>
            {idx >= 1 && prospect.kyc.gstin !== "—" && (
              <div className="mt-0.5"><ValidChip label="GSTIN" /></div>
            )}
          </div>
          <div className="col-span-2">
            <div className="text-[10px] font-semibold uppercase text-muted-foreground/70">Address</div>
            <div className="text-ink">{prospect.kyc.address}</div>
          </div>
        </div>
      ),
    },
    {
      key: "docs",
      title: "Documents received",
      icon: FileText,
      done: idx >= 2,
      date: format(addDays(parseISO(prospect.invitedDate), 2), "yyyy-MM-dd"),
      body:
        prospect.docs.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {prospect.docs.map((d) => (
              <span key={d} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 text-[11px] text-ink">
                <FileText className="size-3 text-muted-foreground" /> {d}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Awaiting KYC documents from client…</p>
        ),
    },
    {
      key: "letter",
      title: "Engagement letter",
      icon: PenLine,
      done: idx >= 3,
      date: format(addDays(parseISO(prospect.invitedDate), 4), "yyyy-MM-dd"),
      body: (
        <div className="rounded-lg border border-border bg-white p-3 text-xs">
          <div className="flex items-center gap-1.5 border-b border-border pb-2">
            <span className="grid size-6 place-items-center rounded bg-primary text-primary-foreground">
              <Building2 className="size-3.5" />
            </span>
            <span className="font-display text-sm font-semibold text-ink">Sharma &amp; Associates</span>
            <span className="ml-auto text-[10px] uppercase text-muted-foreground">Letter of Engagement</span>
          </div>
          <p className="mt-2 text-muted-foreground">
            Scope of services for <span className="font-medium text-ink">{prospect.name}</span>:
          </p>
          <ul className="mt-1 space-y-0.5">
            {prospect.scope.map((s) => (
              <li key={s} className="flex items-center gap-1.5 text-ink">
                <CheckCircle2 className="size-3 text-primary" /> {s}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
            <span className="text-muted-foreground">Annual professional fee</span>
            <span className="font-display text-sm font-semibold tabular text-ink">{formatINR(prospect.feeAnnual)}</span>
          </div>

          {signed && prospect.signedDate ? (
            <div className="mt-3 flex items-center gap-2 rounded-md bg-success-soft px-2.5 py-2 text-success">
              <PenLine className="size-3.5" />
              <span className="text-[11px] font-medium">
                Digitally signed by {prospect.contactName} on {fmt(prospect.signedDate)}
              </span>
            </div>
          ) : idx >= 3 ? (
            <div className="mt-3 flex items-center justify-between rounded-md bg-warning-soft px-2.5 py-2">
              <span className="text-[11px] font-medium text-warning">Awaiting signature</span>
              <Button size="sm" variant="outline" className="h-7" onClick={() => toast.success("Engagement letter resent ✓")}>
                Resend
              </Button>
            </div>
          ) : (
            <div className="mt-3 text-[11px] text-muted-foreground">Letter not yet generated.</div>
          )}
        </div>
      ),
    },
    {
      key: "active",
      title: "Activated",
      icon: Rocket,
      done: idx >= 4,
      date: prospect.signedDate,
      body: signed ? (
        <p className="text-xs font-medium text-success">Client live in Munim ✓ — added to dashboard & compliance calendar.</p>
      ) : (
        <p className="text-xs text-muted-foreground">Activates automatically once the letter is signed.</p>
      ),
    },
  ];

  return (
    <ol className="relative space-y-5 border-l border-border pl-6">
      {steps.map((s) => (
        <li key={s.key} className="relative">
          <span
            className={cn(
              "absolute -left-[31px] grid size-7 place-items-center rounded-full ring-4 ring-card",
              s.done ? "bg-success text-white" : "bg-muted text-muted-foreground"
            )}
          >
            {s.done ? <s.icon className="size-3.5" /> : <Clock className="size-3.5" />}
          </span>
          <div className="flex items-center justify-between">
            <span className={cn("text-sm font-semibold", s.done ? "text-ink" : "text-muted-foreground")}>
              {s.title}
            </span>
            {s.done && s.date && (
              <span className="text-[11px] text-muted-foreground">{fmt(s.date)}</span>
            )}
          </div>
          <div className="mt-2">{s.body}</div>
        </li>
      ))}
    </ol>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase text-muted-foreground/70">{label}</div>
      <div className="text-ink">{value}</div>
    </div>
  );
}

// --- kanban card -------------------------------------------------------------
function ProspectCard({ prospect, onOpen }: { prospect: Prospect; onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="w-full rounded-xl border border-border bg-card p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-start gap-2.5">
        <Avatar initials={prospect.avatarInitials} seed={prospect.id} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-ink">{prospect.name}</div>
          <div className="truncate text-[11px] text-muted-foreground">{prospect.business}</div>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <Badge variant="neutral">{prospect.constitution}</Badge>
        {prospect.stage === "Signed" ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
            <CheckCircle2 className="size-3" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="size-3" /> {prospect.timeInStage}
          </span>
        )}
      </div>
    </button>
  );
}

export default function Onboarding() {
  const [openId, setOpenId] = useState<string | null>(null);

  // resolve selected prospect across all stages
  const selected =
    openId != null
      ? onboardStages.flatMap((s) => prospectsByStage(s)).find((p) => p.id === openId) ?? null
      : null;

  const startOnboarding = () => {
    addActivity("🪪", "New onboarding started — invite link sent via WhatsApp + email", "Onboarding");
    toast.success("Onboarding invite sent ✓");
  };

  return (
    <FadeUp>
      <PageHeader
        title="Client Onboarding"
        subtitle="From first contact to signed engagement — fully automated."
        action={
          <Button onClick={startOnboarding}>
            <Plus className="size-4" /> Start onboarding
          </Button>
        }
      />

      {/* Pitch stat */}
      <FadeItem className="mb-5">
        <Card className="flex flex-wrap items-center gap-4 border-primary/15 bg-primary-soft/40 p-5">
          <motion.span
            className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground"
            animate={{ rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Zap className="size-5" />
          </motion.span>
          <div>
            <div className="font-display text-base font-semibold text-ink">
              Onboarding time: 2 weeks → 2 days
            </div>
            <p className="text-sm text-muted-foreground">
              No paperwork, no back-and-forth. Munim invites, validates KYC, collects docs, and gets the engagement letter signed.
            </p>
          </div>
        </Card>
      </FadeItem>

      {/* Kanban */}
      <FadeItem>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {onboardStages.map((stage) => {
            const cards = prospectsByStage(stage);
            const meta = stageMeta[stage];
            return (
              <div key={stage} className="flex flex-col rounded-2xl bg-muted/40 p-3">
                <div className="mb-3 flex items-center gap-2 px-1">
                  <span className={cn("size-2 rounded-full", meta.dot)} />
                  <span className="text-xs font-semibold uppercase tracking-wide text-ink">{meta.label}</span>
                  <span className="ml-auto rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                    {cards.length}
                  </span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {cards.map((p) => (
                    <ProspectCard key={p.id} prospect={p} onOpen={() => setOpenId(p.id)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </FadeItem>

      {/* Stepper drawer */}
      <Sheet open={selected !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="max-w-xl">
          {selected && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-3">
                  <Avatar initials={selected.avatarInitials} seed={selected.id} size="md" />
                  <div>
                    <SheetTitle>{selected.name}</SheetTitle>
                    <SheetDescription>
                      {selected.business} · {selected.constitution}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="-mr-2 flex-1 overflow-y-auto pr-2 pt-2 scrollbar-slim">
                <StepperDetail prospect={selected} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </FadeUp>
  );
}
