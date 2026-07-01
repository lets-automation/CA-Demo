import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  CheckCircle2,
  Loader2,
  CalendarClock,
  Upload,
  FileCheck2,
  CreditCard,
  Send,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getClientById, invoicesForClient, formatINR, relativeDay } from "@/data/mockData";
import { usePersistentState } from "@/lib/usePersistentState";

// The portal is what the CA's *client* sees — we hard-wire it to Patel Textiles.
const client = getClientById("c1")!;
const outstanding = invoicesForClient(client.id).filter((i) => i.status !== "Paid");

type FilingTone = "filed" | "progress" | "upcoming";

const filings: {
  name: string;
  period: string;
  tone: FilingTone;
  headline: string;
  detail: string;
}[] = [
  {
    name: "GSTR-1",
    period: "April 2026",
    tone: "filed",
    headline: "Filed",
    detail: "Submitted to GSTN on 11 May 2026. Nothing needed from you. ✓",
  },
  {
    name: "GSTR-3B",
    period: "May 2026",
    tone: "progress",
    headline: "In progress — with your CA",
    detail: "Priya from Sharma & Associates is preparing this. Due 20 Jun 2026.",
  },
  {
    name: "Income Tax Return (ITR)",
    period: "FY 2025-26",
    tone: "upcoming",
    headline: "Upcoming",
    detail: "We'll start once your books are closed. Due 31 Jul 2026.",
  },
];

const toneMap: Record<
  FilingTone,
  { icon: typeof CheckCircle2; ring: string; chip: string; line: string }
> = {
  filed: {
    icon: CheckCircle2,
    ring: "bg-success-soft text-success",
    chip: "bg-success-soft text-success",
    line: "bg-success",
  },
  progress: {
    icon: Loader2,
    ring: "bg-primary-soft text-primary",
    chip: "bg-primary-soft text-primary",
    line: "bg-primary/40",
  },
  upcoming: {
    icon: CalendarClock,
    ring: "bg-slate-soft text-slate-deep",
    chip: "bg-slate-soft text-slate-deep",
    line: "bg-border",
  },
};

// Documents the client still needs to self-serve upload.
const docsNeeded = [
  { id: "dn1", name: "Purchase bills — May 2026", hint: "For GSTR-3B input credit" },
  { id: "dn2", name: "Bank statement — May 2026", hint: "Reconciliation" },
];

const fade = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 * i, duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

function Section({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <motion.div variants={fade} custom={index} initial="hidden" animate="show">
      {children}
    </motion.div>
  );
}

export default function Portal() {
  const [uploaded, setUploaded] = usePersistentState<Record<string, boolean>>("munim.portal.uploads", {});
  const [messages, setMessages] = useState<{ from: "client" | "ca"; text: string }[]>([
    { from: "ca", text: "Hi Hiren! Your April GST is all filed. Let me know if you need anything 🙏" },
  ]);
  const [draft, setDraft] = useState("");

  const upload = (id: string, name: string) => {
    setUploaded((u) => ({ ...u, [id]: true }));
    toast.success(`Uploaded "${name}" ✓ — sent to your CA`);
  };

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [...m, { from: "client", text }]);
    setDraft("");
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        { from: "ca", text: "Got it — I'll take a look and get back to you shortly. 👍" },
      ]);
    }, 1100);
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Lighter client-facing chrome — no firm sidebar */}
      <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <svg viewBox="0 0 32 32" className="size-5" fill="none">
                <path
                  d="M9 22V10h2.6l4.4 7 4.4-7H23v12h-2.4v-7.6L16.4 20h-.8L11.4 14.4V22H9z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <div className="font-display text-base font-semibold text-ink">Client Portal</div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="size-3 text-primary" />
                Powered by Sharma &amp; Associates · Munim
              </div>
            </div>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft className="size-4" /> Firm view
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-5 py-8">
        {/* Greeting */}
        <Section index={0}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold text-ink">
                Hello, {client.name.replace(" Pvt Ltd", "")} 👋
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Here's where your filings, documents and invoices live — check anytime.
              </p>
            </div>
            <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft font-display text-lg font-semibold text-primary sm:grid">
              {client.avatarInitials}
            </span>
          </div>
        </Section>

        {/* Filing status — the whole point: "mera filing hua?" */}
        <Section index={1}>
          <Card>
            <CardHeader>
              <CardTitle>Your Filing Status</CardTitle>
              <p className="text-sm text-muted-foreground">
                Plain-language status of every return we handle for you.
              </p>
            </CardHeader>
            <CardContent className="space-y-0">
              {filings.map((f, i) => {
                const t = toneMap[f.tone];
                const Icon = t.icon;
                const last = i === filings.length - 1;
                return (
                  <div key={f.name} className="flex gap-4">
                    {/* timeline rail */}
                    <div className="flex flex-col items-center">
                      <span className={cn("grid size-9 place-items-center rounded-full", t.ring)}>
                        <Icon className={cn("size-4.5", f.tone === "progress" && "animate-spin")} />
                      </span>
                      {!last && <span className={cn("my-1 w-0.5 flex-1 rounded-full", t.line)} />}
                    </div>
                    <div className={cn("min-w-0 flex-1", last ? "pb-1" : "pb-6")}>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium text-ink">{f.name}</span>
                        <span className="text-xs text-muted-foreground">· {f.period}</span>
                        <span
                          className={cn(
                            "ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium",
                            t.chip
                          )}
                        >
                          {f.headline}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-snug text-muted-foreground">
                        {f.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </Section>

        {/* Documents needed — self-serve upload */}
        <Section index={2}>
          <Card>
            <CardHeader>
              <CardTitle>Documents needed from you</CardTitle>
              <p className="text-sm text-muted-foreground">
                Upload here and we'll auto-file them — no WhatsApp back-and-forth.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {docsNeeded.map((d) => {
                const done = uploaded[d.id];
                return (
                  <div
                    key={d.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card p-3"
                  >
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-lg",
                        done ? "bg-success-soft text-success" : "bg-warning-soft text-warning"
                      )}
                    >
                      {done ? <FileCheck2 className="size-4.5" /> : <Upload className="size-4.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{d.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {done ? "Received — thank you!" : d.hint}
                      </p>
                    </div>
                    {done ? (
                      <span className="text-xs font-medium text-success">Uploaded ✓</span>
                    ) : (
                      <Button size="sm" variant="soft" onClick={() => upload(d.id, d.name)}>
                        <Upload className="size-3.5" /> Upload
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </Section>

        {/* Invoices — pay now */}
        <Section index={3}>
          <Card>
            <CardHeader>
              <CardTitle>Your invoices</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {outstanding.length === 0 && (
                <p className="text-sm text-muted-foreground">You're all paid up — thank you! 🎉</p>
              )}
              {outstanding.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">Invoice {inv.invoiceNo}</p>
                    <p className="text-xs text-muted-foreground">
                      Due {relativeDay(inv.dueDate)} · professional fees
                    </p>
                  </div>
                  <div className="font-display text-xl font-semibold tabular text-ink">
                    {formatINR(inv.amount)}
                  </div>
                  <Button onClick={() => toast.success("Opening secure UPI payment… ✓")}>
                    <CreditCard className="size-4" /> Pay now
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </Section>

        {/* Ask your CA — mock chat */}
        <Section index={4}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" /> Ask your CA
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Quick question? Message the Sharma &amp; Associates team directly.
              </p>
            </CardHeader>
            <CardContent>
              <div className="mb-3 space-y-2">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn("flex", m.from === "client" ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[78%] rounded-2xl px-3.5 py-2 text-[13px] leading-snug",
                        m.from === "client"
                          ? "rounded-br-sm bg-primary text-primary-foreground"
                          : "rounded-bl-sm bg-muted text-ink"
                      )}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder="Type your message…"
                />
                <Button size="icon" onClick={send} aria-label="Send">
                  <Send className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </Section>

        <p className="pt-2 text-center text-xs text-muted-foreground">
          🔒 Secure client portal · Sharma &amp; Associates, Ahmedabad · Powered by Munim
        </p>
      </main>
    </div>
  );
}
