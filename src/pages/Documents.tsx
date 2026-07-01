import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Send,
  CheckCheck,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Paperclip,
  FolderCheck,
  Bot,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { FadeUp, FadeItem } from "@/components/FadeUp";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/Avatar";
import { cn } from "@/lib/utils";
import {
  clients,
  docsForClient,
  documents,
  getClientById,
  type Client,
  type DocItem,
} from "@/data/mockData";
import { addActivity } from "@/store/activity";

const PERIOD = "May 2026";
const MONTHLY_COLLECTED = 247;

// ---- file helpers ----------------------------------------------------------
function baseName(name: string) {
  return name.replace(/\s*-\s*(May|Apr|Q\d).*$/i, "").trim();
}

type FileKind = "pdf" | "xls" | "img";
function fileKind(doc: DocItem): FileKind {
  if (doc.type === "Sales Register") return "xls";
  if (doc.type === "Invoice") return "img";
  return "pdf";
}
const fileMeta: Record<FileKind, { ext: string; icon: typeof FileText; cls: string }> = {
  pdf: { ext: "PDF", icon: FileText, cls: "bg-danger-soft text-danger" },
  xls: { ext: "XLSX", icon: FileSpreadsheet, cls: "bg-success-soft text-success" },
  img: { ext: "JPG", icon: ImageIcon, cls: "bg-primary-soft text-primary" },
};

// ---- conversation model ----------------------------------------------------
type Msg =
  | { id: string; from: "bot" | "client"; kind: "text"; text: string; time: string; read?: boolean }
  | { id: string; from: "client"; kind: "file"; doc: DocItem; time: string }
  | { id: string; from: "bot"; kind: "file-receipt"; text: string; time: string; read?: boolean };

function t(h: number, m: number) {
  return `${h}:${m.toString().padStart(2, "0")} AM`;
}

function buildThread(client: Client): Msg[] {
  const docs = docsForClient(client.id);
  const firstName = client.contactName.split(" ").slice(-1)[0] || client.contactName;
  const msgs: Msg[] = [];

  msgs.push({
    id: `${client.id}-m0`,
    from: "bot",
    kind: "text",
    text: `Hi ${firstName} ji 🙏 For GSTR-3B (${PERIOD}) filing, please share:\n${docs
      .map((d, i) => `${i + 1}) ${baseName(d.name)}`)
      .join("\n")}`,
    time: t(9, 5),
    read: true,
  });
  msgs.push({
    id: `${client.id}-m1`,
    from: "client",
    kind: "text",
    text: "Sure, sending now 👍",
    time: t(9, 7),
  });

  let min = 8;
  docs.forEach((d, idx) => {
    if (d.status === "Pending") return;
    msgs.push({ id: `${client.id}-f${idx}`, from: "client", kind: "file", doc: d, time: t(9, min) });
    min += 1;
    msgs.push({
      id: `${client.id}-r${idx}`,
      from: "bot",
      kind: "file-receipt",
      text: `✓ Received — auto-filed under ${client.name} / ${PERIOD}`,
      time: t(9, min),
      read: true,
    });
    min += 1;
  });

  const pending = docs.filter((d) => d.status === "Pending");
  if (pending.length) {
    msgs.push({
      id: `${client.id}-nudge`,
      from: "bot",
      kind: "text",
      text: `Gentle reminder 🙏 still awaiting: ${pending.map((d) => baseName(d.name)).join(", ")}. Reply here anytime — I'll auto-file them for you.`,
      time: t(9, min + 2),
      read: false,
    });
  }
  return msgs;
}

function convStatus(client: Client): { label: string; variant: "success" | "warning" | "neutral" } {
  const docs = docsForClient(client.id);
  const received = docs.filter((d) => d.status !== "Pending").length;
  if (docs.length === 0) return { label: "No requests", variant: "neutral" };
  if (received === docs.length) return { label: "Complete", variant: "success" };
  if (received === 0) return { label: "Awaiting reply", variant: "warning" };
  return { label: `${received}/${docs.length} docs received`, variant: "warning" };
}

function lastPreview(client: Client): string {
  const docs = docsForClient(client.id);
  const pending = docs.filter((d) => d.status === "Pending");
  if (pending.length) return `🤖 Awaiting: ${baseName(pending[0].name)}`;
  return "✓ All documents auto-filed";
}

// ---- chat bubbles ----------------------------------------------------------
function FileBubble({ doc }: { doc: DocItem }) {
  const meta = fileMeta[fileKind(doc)];
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/70 p-2 ring-1 ring-black/5">
      <span className={cn("grid size-10 place-items-center rounded-lg", meta.cls)}>
        <meta.icon className="size-5" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[13px] font-medium text-ink">{doc.name}</div>
        <div className="text-[11px] text-muted-foreground">
          {meta.ext} · {doc.sizeKb} KB
        </div>
      </div>
    </div>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  const mine = msg.from === "bot";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn("flex", mine ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-3 py-2 text-[13px] shadow-sm",
          mine
            ? "rounded-br-md bg-[#DCF8C6] text-ink"
            : "rounded-bl-md bg-white text-ink ring-1 ring-black/5"
        )}
      >
        {msg.kind === "file" ? (
          <FileBubble doc={msg.doc} />
        ) : (
          <p className="whitespace-pre-line leading-snug">{msg.text}</p>
        )}
        <div className={cn("mt-1 flex items-center justify-end gap-1 text-[10px] text-muted-foreground")}>
          {msg.time}
          {mine && "read" in msg && (
            <CheckCheck className={cn("size-3.5", msg.read ? "text-sky-500" : "text-muted-foreground/60")} />
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TypingBubble() {
  return (
    <div className="flex justify-end">
      <div className="flex items-center gap-1 rounded-2xl rounded-br-md bg-[#DCF8C6] px-3 py-2.5 shadow-sm">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-primary/60"
            animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
    </div>
  );
}

// ---- page ------------------------------------------------------------------
export default function Documents() {
  const [selectedId, setSelectedId] = useState(clients[0].id);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const client = getClientById(selectedId)!;
  const thread = useMemo(() => buildThread(client), [client]);

  const list = useMemo(
    () => clients.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  // progressive reveal so the bot "types" each reply — feels live
  useEffect(() => {
    setShown(0);
    const id = setInterval(() => {
      setShown((c) => {
        if (c >= thread.length) {
          clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 550);
    return () => clearInterval(id);
  }, [thread]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [shown]);

  const nextIsBotTyping = shown < thread.length && thread[shown].from === "bot";

  const autoFiled = useMemo(() => documents.filter((d) => d.status === "Auto-filed"), []);

  const sendToAll = () => {
    addActivity("📲", "Document checklist sent to all pending clients for May filing", "Documents");
    toast.success("Checklist sent to all pending clients on WhatsApp ✓");
  };

  return (
    <FadeUp>
      {/* Header strip */}
      <FadeItem>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-primary-soft/40 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Bot className="size-5" />
            </span>
            <div>
              <h1 className="font-display text-base font-semibold text-ink">
                🤖 {MONTHLY_COLLECTED} documents auto-collected & filed this month
              </h1>
              <p className="text-sm text-muted-foreground">Zero manual chasing — the bot asks, collects, and files.</p>
            </div>
          </div>
          <Button onClick={sendToAll}>
            <Send className="size-4" /> Send checklist to all pending clients
          </Button>
        </div>
      </FadeItem>

      {/* WhatsApp tool */}
      <FadeItem>
        <div className="flex h-[calc(100vh-15rem)] min-h-[520px] overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {/* LEFT: conversation list */}
          <div className="flex w-72 shrink-0 flex-col border-r border-border">
            <div className="border-b border-border p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chats…"
                  className="h-9 w-full rounded-xl border border-border bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-slim">
              {list.map((c) => {
                const status = convStatus(c);
                const active = c.id === selectedId;
                const unread = status.label === "Awaiting reply" || status.variant === "warning";
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={cn(
                      "flex w-full items-center gap-3 border-b border-border/60 px-3 py-3 text-left transition-colors",
                      active ? "bg-primary-soft/50" : "hover:bg-muted/50"
                    )}
                  >
                    <Avatar initials={c.avatarInitials} seed={c.id} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-ink">{c.name}</span>
                        {unread && <span className="size-2 shrink-0 rounded-full bg-success" />}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{lastPreview(c)}</div>
                      <Badge variant={status.variant} className="mt-1">
                        {status.label}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER: chat */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* chat header */}
            <div className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
              <Avatar initials={client.avatarInitials} seed={client.id} size="md" />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-ink">{client.name}</div>
                <div className="flex items-center gap-1.5 text-xs text-success">
                  <span className="size-1.5 rounded-full bg-success" /> Munim bot active
                </div>
              </div>
              <span className="ml-auto font-mono text-xs text-muted-foreground">{client.phone}</span>
            </div>

            {/* messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-2 overflow-y-auto scrollbar-slim p-4"
              style={{
                backgroundColor: "#EAE0D5",
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,.35) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            >
              <div className="mx-auto mb-2 w-fit rounded-full bg-white/70 px-3 py-1 text-[11px] text-muted-foreground">
                Today · auto-collection for {PERIOD}
              </div>
              {thread.slice(0, shown).map((m) => (
                <Bubble key={m.id} msg={m} />
              ))}
              <AnimatePresence>{nextIsBotTyping && <TypingBubble />}</AnimatePresence>
            </div>

            {/* composer (mock) */}
            <div className="flex items-center gap-2 border-t border-border bg-card px-4 py-3">
              <Paperclip className="size-5 text-muted-foreground" />
              <input
                disabled
                placeholder="Replies are auto-handled by Munim…"
                className="h-9 flex-1 rounded-xl border border-border bg-canvas px-3 text-sm text-muted-foreground"
              />
              <Button
                size="icon"
                aria-label="Send message"
                onClick={() => toast.success("Munim handles replies automatically ✓")}
              >
                <Send className="size-4" />
              </Button>
            </div>
          </div>

          {/* RIGHT: auto-collected rail */}
          <div className="hidden w-72 shrink-0 flex-col border-l border-border xl:flex">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <FolderCheck className="size-4 text-success" />
              <span className="text-sm font-semibold text-ink">Auto-collected this month</span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto scrollbar-slim p-3">
              {autoFiled.map((d) => {
                const owner = getClientById(d.clientId)!;
                const meta = fileMeta[fileKind(d)];
                return (
                  <div key={d.id} className="rounded-xl border border-border p-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className={cn("grid size-8 place-items-center rounded-lg", meta.cls)}>
                        <meta.icon className="size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium text-ink">{d.name}</div>
                        <div className="truncate text-[11px] text-muted-foreground">{owner.name}</div>
                      </div>
                    </div>
                    <Badge variant="success" className="mt-2">Auto-filed</Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </FadeItem>
    </FadeUp>
  );
}
