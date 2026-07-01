import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bot, Send, Sparkles, ArrowRight, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FadeUp } from "@/components/FadeUp";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  clients,
  documents,
  unpaidInvoices,
  overdueTasks,
  upcomingDeadlines,
  totals,
  getClientById,
  prospectsByStage,
  onboardStages,
  formatINR,
  relativeDay,
} from "@/data/mockData";

interface Reply {
  text: string;
  items?: { label: string; sub?: string; value?: string }[];
  link?: { to: string; label: string };
}
interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text?: string;
  reply?: Reply;
}

const SUGGESTIONS = [
  "Who has overdue filings?",
  "How much fee is outstanding?",
  "Which clients haven't sent documents?",
  "Show ITC at risk this month",
  "What's due this week?",
  "Top 5 clients by fee",
  "How's the onboarding pipeline?",
];

// --- rule-based answerer over the live mock data -----------------------------
function respond(query: string): Reply {
  const s = query.toLowerCase();

  if (s.includes("overdue") || (s.includes("miss") && s.includes("fil"))) {
    const od = overdueTasks();
    return {
      text: `${od.length} filings are currently overdue. The ones needing attention first:`,
      items: od.slice(0, 6).map((t) => ({
        label: `${getClientById(t.clientId)!.name} · ${t.type}`,
        sub: t.period,
        value: relativeDay(t.dueDate),
      })),
      link: { to: "/compliance", label: "Open Compliance Calendar" },
    };
  }

  if (s.includes("itc") || s.includes("reconcil") || s.includes("2b") || s.includes("input credit")) {
    return {
      text: "For Patel Textiles (May 2026), ₹15,120 of ITC is at risk — 3 vendors haven't filed their GSTR-1. There's also ₹2,340 of extra credit sitting in 2B that isn't in the books yet.",
      link: { to: "/reconciliation", label: "Open GST Reconciliation" },
    };
  }

  if (s.includes("notice") || s.includes("litigation") || s.includes("department") || s.includes("asmt") || s.includes("drc")) {
    return {
      text: "There are open notices that need a response — including an ASMT-10 (ITC mismatch) and a 139(9) defective return that's now overdue. Munim has drafted replies for each.",
      link: { to: "/notices", label: "Open Notices & Litigation" },
    };
  }

  if (s.includes("this week") || (s.includes("due") && !s.includes("overdue"))) {
    const up = upcomingDeadlines(7);
    return {
      text: `${up.length} deadlines fall within the next 7 days:`,
      items: up.slice(0, 6).map((t) => ({
        label: `${getClientById(t.clientId)!.name} · ${t.type}`,
        sub: t.period,
        value: relativeDay(t.dueDate),
      })),
      link: { to: "/compliance", label: "Open Compliance Calendar" },
    };
  }

  if (s.includes("collect") || s.includes("collection")) {
    return {
      text: `You've collected ${formatINR(totals.feesCollected)} of ${formatINR(totals.feesBilled)} billed this period — a 91% on-time collection rate. ${formatINR(totals.feesOutstanding)} is still outstanding.`,
      link: { to: "/fees", label: "Open Fees & Payments" },
    };
  }

  if (s.includes("outstanding") || s.includes("unpaid") || (s.includes("fee") && !s.includes("top") && !s.includes("annual"))) {
    const un = [...unpaidInvoices()].sort((a, b) => b.amount - a.amount);
    return {
      text: `Total fees outstanding: ${formatINR(totals.feesOutstanding)} across ${un.length} invoices. Largest pending:`,
      items: un.slice(0, 5).map((i) => ({
        label: getClientById(i.clientId)!.name,
        sub: `${i.invoiceNo} · ${i.status}`,
        value: formatINR(i.amount),
      })),
      link: { to: "/fees", label: "Open Fees & Payments" },
    };
  }

  if (s.includes("document") || s.includes("docs") || s.includes("haven't sent") || s.includes("pending")) {
    const pend = documents.filter((d) => d.status === "Pending");
    const byClient = new Map<string, number>();
    pend.forEach((d) => byClient.set(d.clientId, (byClient.get(d.clientId) ?? 0) + 1));
    return {
      text: `${pend.length} documents are still pending from clients:`,
      items: [...byClient.entries()].slice(0, 6).map(([cid, n]) => ({
        label: getClientById(cid)!.name,
        value: `${n} pending`,
      })),
      link: { to: "/documents", label: "Open WhatsApp Bot" },
    };
  }

  if (s.includes("onboard") || s.includes("pipeline") || s.includes("prospect")) {
    return {
      text: "Here's the onboarding pipeline right now:",
      items: onboardStages.map((st) => ({ label: st, value: `${prospectsByStage(st).length}` })),
      link: { to: "/onboarding", label: "Open Onboarding" },
    };
  }

  if (s.includes("top") || s.includes("biggest") || s.includes("largest") || (s.includes("fee") && s.includes("annual"))) {
    const top = [...clients].sort((a, b) => b.feeAnnual - a.feeAnnual).slice(0, 5);
    return {
      text: "Your top 5 clients by annual fee:",
      items: top.map((c) => ({ label: c.name, sub: c.type, value: formatINR(c.feeAnnual) })),
      link: { to: "/clients", label: "Open Clients" },
    };
  }

  if (s.includes("patel")) {
    const c = getClientById("c1")!;
    const open = overdueTasks().filter((t) => t.clientId === c.id).length + upcomingDeadlines(30).filter((t) => t.clientId === c.id).length;
    return {
      text: `Patel Textiles snapshot:`,
      items: [
        { label: "Annual fee", value: formatINR(c.feeAnnual) },
        { label: "Open obligations (30d)", value: `${open}` },
        { label: "ITC at risk (May)", value: "₹15,120" },
        { label: "GSTIN", value: c.gstin },
      ],
      link: { to: "/clients/c1", label: "Open client profile" },
    };
  }

  return {
    text: "I can answer questions about deadlines, fees & collections, pending documents, GST/ITC reconciliation, notices, your clients and the onboarding pipeline — all from your live data. Try one of these:",
  };
}

function AssistantBubble({ reply }: { reply: Reply }) {
  return (
    <div className="max-w-[85%] space-y-2 rounded-2xl rounded-bl-md bg-card px-4 py-3 text-sm text-ink shadow-sm ring-1 ring-border">
      <p className="leading-relaxed">{reply.text}</p>
      {reply.items && reply.items.length > 0 && (
        <div className="space-y-1 rounded-xl bg-muted/50 p-2">
          {reply.items.map((it, i) => (
            <div key={i} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5">
              <div className="min-w-0">
                <div className="truncate text-[13px] font-medium text-ink">{it.label}</div>
                {it.sub && <div className="truncate text-[11px] text-muted-foreground">{it.sub}</div>}
              </div>
              {it.value && <span className="shrink-0 text-[13px] font-semibold tabular text-primary">{it.value}</span>}
            </div>
          ))}
        </div>
      )}
      {reply.link && (
        <Button asChild variant="soft" size="sm" className="mt-1">
          <Link to={reply.link.to}>
            {reply.link.label} <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      )}
    </div>
  );
}

export default function Assistant() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      reply: {
        text: "Hi CA Rajesh 👋 I'm Munim — your practice copilot. Ask me anything about your clients, deadlines, fees, ITC, or notices. Here are a few things I can do:",
      },
    },
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || typing) return;
    setDraft("");
    setMessages((m) => [...m, { id: `u${m.length}`, role: "user", text: q }]);
    setTyping(true);
    setTimeout(() => {
      const reply = respond(q);
      setTyping(false);
      setMessages((m) => [...m, { id: `a${m.length}`, role: "assistant", reply }]);
    }, 750);
  };

  return (
    <FadeUp>
      <PageHeader
        title="AI Assistant"
        subtitle="Ask anything about your practice — Munim answers from your live data."
      />

      <Card className="flex h-[calc(100vh-15rem)] min-h-[480px] flex-col overflow-hidden">
        {/* messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto scrollbar-slim p-5">
          {messages.map((m) => (
            <div key={m.id} className={cn("flex items-start gap-2.5", m.role === "user" ? "flex-row-reverse" : "")}>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-lg",
                  m.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                {m.role === "assistant" ? <Bot className="size-4" /> : <User className="size-4" />}
              </span>
              {m.role === "assistant" ? (
                <AssistantBubble reply={m.reply!} />
              ) : (
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-sm">
                  {m.text}
                </div>
              )}
            </div>
          ))}

          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Bot className="size-4" />
                </span>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-card px-4 py-3 shadow-sm ring-1 ring-border">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="size-1.5 rounded-full bg-primary/60" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* suggestion chips (only before the first question) */}
          {messages.length === 1 && !typing && (
            <div className="flex flex-wrap gap-2 pl-10">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-primary/40 hover:bg-primary-soft/40"
                >
                  <Sparkles className="size-3 text-primary" /> {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* composer */}
        <div className="flex items-center gap-2 border-t border-border bg-card px-4 py-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask(draft)}
            placeholder="Ask about deadlines, fees, ITC, notices…"
            className="h-10 flex-1 rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          />
          <Button size="icon" onClick={() => ask(draft)} aria-label="Send">
            <Send className="size-4" />
          </Button>
        </div>
      </Card>
    </FadeUp>
  );
}
