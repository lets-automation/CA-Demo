# Munim — AI Practice OS for Chartered Accountants
### Step-by-Step Build Guide (Clickable Demo Prototype)

> **What this file is:** A complete, professional set of prompts you paste — **one step at a time** — into your AI coding assistant (Cursor, Claude Code, Copilot Chat, etc.) inside VS Code. Each step builds one part of the app. Splitting it this way keeps every prompt small enough that your AI tool stays sharp and doesn't lose context.
>
> **Working product name:** *Munim* (Hindi for the trusted family accountant — modern, Indian, memorable). Rename freely.

---

## 0. How to use this file (read once)

1. Open an empty folder in VS Code. Start a fresh chat with your AI coding tool.
2. **First, paste the "MASTER CONTEXT PROMPT" (Section 3).** This teaches the AI what we're building, the stack, the design rules, and the mock-data world. Paste it at the start of *every new session* so context is never lost.
3. Then paste **Step 1**. Let it finish and run it. Verify it looks right.
4. Paste **Step 2**, then **Step 3**, and so on — in order. Do not skip.
5. If a new session starts (context reset), re-paste the Master Context Prompt, tell it "Steps 1–N are already done," then continue.

**Golden rules for you:**
- One step = one prompt = one focused change. Don't merge steps.
- After each step, run `npm run dev` and eyeball the result before moving on.
- This is a **clickable prototype with mock data** — no real backend, no real APIs. Everything is fake but must *look and feel 100% real*.

---

## 1. What we are building (the pitch in one screen)

Munim is the **AI command center a CA firm runs its whole practice from**. It turns the daily chaos in your pitch image into one calm dashboard. Seven modules:

| # | Module | What it kills (the pain) |
|---|--------|--------------------------|
| 1 | **Dashboard / Command Center** | "No status visibility" — one glance shows everything |
| 2 | **Clients** | Scattered client info → one organized place |
| 3 | **Compliance Calendar** | GST/TDS/ITR deadline panic → auto-tracked + auto-reminders |
| 4 | **WhatsApp Doc Collection Bot** | Chasing clients 10 times → bot collects & auto-files docs |
| 5 | **AI Invoice/Bill Extraction** | Manual data entry for hours → seconds |
| 6 | **Fee Collection** | "Who paid, who didn't" → auto invoice + link + reminders |
| 7 | **Client Onboarding Bot** | Slow KYC/engagement → fully automated pipeline |
| 8 | **Quarterly P&L + Advisory** | No upsell → auto P&L becomes advisory revenue |
| + | **Client Portal** | "Mera filing hua?" calls → clients self-check anytime |

**The story you tell the client:** *"Right now you live in WhatsApp and Excel. Munim does the chasing, the data entry, the reminders, and the filing-tracking automatically — so you handle 2× the clients with the same team, and never miss a deadline again."*

**The "AI is alive" trick:** a global **AI Activity Feed** runs through the app showing the bot working in real time ("🤖 Reminder sent to Patel Textiles for GSTR-3B", "🤖 Extracted 14 line items from Shah Enterprises bills"). This is what makes clients *feel* the automation at first sight.

---

## 2. Tech stack (best practice for this demo)

- **React + Vite + TypeScript** — instant dev server, type safety, zero backend overhead
- **Tailwind CSS** — fast, consistent styling
- **shadcn/ui** — production-grade accessible components (cards, dialogs, tabs, tables, badges)
- **Framer Motion** — the smooth animations that make it feel premium
- **Recharts** — P&L and dashboard charts
- **lucide-react** — clean icons
- **react-router-dom** — page navigation
- **date-fns** — date handling for the compliance calendar

No database, no auth, no server. All data is a static TypeScript file. That's the point — it's a demo, and it'll *look* fully real.

---

## 3. ⭐ MASTER CONTEXT PROMPT (paste at the start of EVERY session)

```
You are my senior frontend engineer + product designer. We are building a high-fidelity
CLICKABLE PROTOTYPE (no backend) called "Munim" — an AI practice-management app for Indian
Chartered Accountants. It must look and feel like a real, shipped, premium SaaS product.

STACK (do not deviate):
- React + Vite + TypeScript
- Tailwind CSS
- shadcn/ui components
- Framer Motion for animation
- Recharts for charts
- lucide-react for icons
- react-router-dom for routing
- date-fns for dates
All data is MOCK and lives in a single TypeScript module. No real APIs, no fetch calls,
no backend, no auth. Simulate AI/automation with timeouts and pre-written results.

DESIGN SYSTEM (use everywhere, via Tailwind theme tokens + CSS variables):
- Aesthetic: refined, trustworthy fintech. Calm, premium, confident. NOT generic AI-slop,
  NO purple-on-white gradients.
- Canvas background: warm off-white #FBFAF8. Cards: pure white #FFFFFF.
- Ink / text: #0B1221 (near-black navy). Muted text: #5B6472.
- Primary (brand/teal): #0F766E ; primary-hover #0D5F58 ; primary-soft bg #E7F4F2.
- Deadline / warning: amber #B45309 (soft bg #FEF3E2).
- Overdue / danger: rose #BE123C (soft bg #FCE8EC).
- Success / filed: emerald #047857 (soft bg #E6F4EE).
- Borders: #ECEAE4. Soft shadow: 0 1px 2px rgba(11,18,33,.04), 0 8px 24px rgba(11,18,33,.06).
- Radius: cards rounded-2xl (16px), buttons/inputs rounded-xl (12px).
- Fonts: load from fontshare/google. Headings + big numbers: "Clash Display" (700/600).
  Body/UI: "Geist Sans" (or "General Sans"). Money/numbers: tabular-nums always.
- Generous whitespace, clear hierarchy, max content width ~1280px.
- Every status uses a colored pill/badge (Filed=emerald, In Progress=teal, Pending Docs=amber,
  Overdue=rose, Upcoming=slate).
- Microinteractions: staggered fade-up on page load (Framer Motion), subtle hover lift on cards,
  smooth number count-ups on dashboard KPIs.

CONTEXT (Indian CA domain — keep it authentic):
- Firm: "Sharma & Associates", Ahmedabad. Lead CA: "CA Rajesh Sharma".
- Real compliance vocabulary: GSTR-1 (due 11th), GSTR-3B (due 20th), TDS challans/returns
  (24Q, 26Q), ITR (due 31 July for individuals), ROC filings (AOC-4, MGT-7), Advance Tax.
- Indian formats: GSTIN (e.g. 24ABCDE1234F1Z5), PAN (ABCDE1234F), ₹ amounts with Indian
  comma grouping (₹1,45,000), DD MMM format dates.

RULES:
- Build only what each step asks. Don't scaffold future steps early.
- Reuse the shared mock-data module and shared UI components — never duplicate data.
- TypeScript strict, no `any` where avoidable. Clean, readable code.
- Everything responsive (looks great on a laptop demo screen, degrades gracefully on tablet).
- When I say "simulate AI", show a loading/processing state for ~1.5s then reveal a
  pre-written realistic result.

Acknowledge you understand, then WAIT for me to send the step. Do not start coding yet.
```

> After it acknowledges, send Step 1 below.

---

## STEP 1 — Project scaffold, design system & app shell

```
STEP 1 of 11 — Scaffold the project, install the design system, and build the app shell.
Do ONLY this step.

1. Initialize a Vite + React + TypeScript project. Install and configure: tailwindcss,
   framer-motion, recharts, lucide-react, react-router-dom, date-fns, and set up shadcn/ui.
2. In the Tailwind config + a globals.css, implement the full DESIGN SYSTEM from the master
   context as CSS variables and Tailwind theme extensions (colors, radius, shadow, fonts).
   Load "Clash Display" and "Geist Sans" (use Fontshare/Google CDN links in index.html).
   Set tabular-nums as a utility for money.
3. Build the APP SHELL:
   - A fixed LEFT SIDEBAR (240px) with the Munim logo (a simple ledger/teal mark + wordmark),
     and nav items with lucide icons + labels:
     Dashboard, Clients, Compliance Calendar, Documents (WhatsApp Bot), Invoice Extraction,
     Fees & Payments, Onboarding, Reports & P&L. A divider, then "Client Portal" (opens the
     client-facing view). Active item highlighted with primary-soft bg + teal left border.
   - A TOP BAR: page title (left), a global search input (mock), a "+ New" button, a small
     AI status chip that says "🟢 Automations running", a notification bell with a red dot,
     and the firm avatar "RS" with "CA Rajesh Sharma / Sharma & Associates".
   - MAIN content area on the warm canvas bg, max-width 1280px, generous padding.
4. Set up react-router with routes for all 8 pages above + /portal. For now each page is a
   placeholder that just shows its title in a centered card ("Coming in a later step").
5. Add a reusable <PageHeader title subtitle action/> and a reusable <StatusBadge status/>
   component (handles: Filed, In Progress, Pending Docs, Overdue, Upcoming) using the
   color tokens. Add a <KpiCard/> shell we'll reuse (label, big number, delta, icon).
6. Add a Framer Motion staggered fade-up wrapper used by page content.

Make it feel premium immediately. Show me the folder structure when done.
```

---

## STEP 2 — Central mock-data world

```
STEP 2 of 11 — Create ONE central mock-data module that every page reads from.
Do ONLY this step. No UI changes.

Create src/data/mockData.ts exporting strongly-typed arrays. Make it rich and realistic
(Indian CA context). Include:

A) CLIENTS (~24 clients). Each: id, name, type ("Pvt Ltd" | "LLP" | "Proprietor" |
   "Individual" | "Partnership"), gstin, pan, contactName, phone (+91...), city,
   avatarInitials, status ("Active"), services (array of "GST" | "TDS" | "ITR" | "ROC" |
   "Advisory"), feeAnnual (₹), onboardedDate.
   Use believable names: "Patel Textiles Pvt Ltd", "Shah Enterprises", "Meera Boutique",
   "Krishna Traders", "Dr. Amit Desai", "Verma Constructions", "Zenith Software LLP",
   "Gokul Dairy", "Riya Fashion House", etc.

B) COMPLIANCE TASKS (~60). Each: id, clientId, type ("GSTR-1"|"GSTR-3B"|"TDS 24Q"|
   "TDS 26Q"|"ITR"|"AOC-4"|"Advance Tax"), period (e.g. "May 2026"), dueDate (ISO),
   status ("Filed"|"In Progress"|"Pending Docs"|"Overdue"|"Upcoming"), assignedTo.
   Spread dueDates across the current and next ~30 days. Make a few Overdue, several Upcoming.

C) DOCUMENTS (~40). Each: id, clientId, name (e.g. "Bank Statement - May", "Sales Invoices",
   "Purchase Bills", "Form 16"), type, status ("Received"|"Pending"|"Auto-filed"),
   source ("WhatsApp"|"Email"|"Upload"), receivedAt, sizeKb.

D) INVOICES/FEES (~20). Each: id, clientId, invoiceNo, amount (₹), issuedDate, dueDate,
   status ("Paid"|"Unpaid"|"Overdue"), remindersSent (0-3), paymentLink (mock).

E) AI ACTIVITY FEED (~15 newest-first events). Each: id, icon, text (e.g.
   "Reminder sent to Patel Textiles for GSTR-3B (due in 3 days)",
   "Extracted 14 line items from Shah Enterprises purchase bills",
   "Auto-filed 'Bank Statement - May' for Krishna Traders",
   "Engagement letter signed by Riya Fashion House"), timeAgo, module.

F) P&L DATA for ONE highlighted client (Patel Textiles): 4 quarters of revenue, COGS,
   expenses (split into 4-5 categories), net profit; plus monthly revenue series for charts.

Also add small helper selectors: getClientById, tasksByStatus, upcomingDeadlines(days),
unpaidInvoices, totals (clientCount, deadlinesThisWeek, docsPending, feesOutstanding).
Add INR formatting helper formatINR(amount) -> "₹1,45,000". Keep all dates relative to a
fixed "today" so the demo always looks current.

Output the file. No page wiring yet.
```

---

## STEP 3 — Dashboard / Command Center

```
STEP 3 of 11 — Build the Dashboard page (the first thing a CA sees). Use mockData + the
shared components. Do ONLY this step.

Layout (top to bottom):
1. PageHeader: "Good morning, CA Rajesh 👋" + subtitle "Here's your practice at a glance —
   3 deadlines this week, all under control."
2. A row of 4 KpiCards with animated count-up numbers:
   - Active Clients (24) ↑
   - Deadlines This Week (from data) — amber accent
   - Documents Pending (from data) — links to bot
   - Fees Outstanding (formatINR) — rose accent
3. Two-column main area:
   LEFT (wider):
   - "Upcoming Deadlines" card: a clean list of the next ~6 compliance tasks (client avatar,
     type pill, period, due date with "in X days", StatusBadge). Overdue ones flagged rose.
     Each row has a subtle "Auto-reminder scheduled" tag.
   - "This Month's Filing Progress" card: a horizontal progress bar (e.g. 38 of 52 filings
     done) + small breakdown by status.
   RIGHT (narrower):
   - "🤖 AI Activity" live feed card: the AI Activity events, newest first, each with icon,
     text, timeAgo. Add a tiny pulsing green dot header "Automations running". Make the top
     item animate in (slide+fade) every ~6 seconds by rotating the array, so it feels live.
   - "Quick Actions" card: buttons — Send doc checklist, Run invoice extraction,
     Generate P&L, Add client (each routes to the relevant page).
4. A bottom "Revenue vs Last Year" mini area chart (Recharts) using mock monthly fees.

Polish: staggered fade-up entrance, hover lift on cards, tabular-nums on all numbers.
This page must make someone go "whoa" in the first 3 seconds.
```

---

## STEP 4 — Clients (list + detail)

```
STEP 4 of 11 — Build the Clients module: a list page and a client detail page.
Do ONLY this step.

CLIENTS LIST (/clients):
- PageHeader "Clients" + "+ Add Client" action.
- Filter chips (All / GST / TDS / ITR / ROC) + a search box (filters by name) + a
  segmented toggle Grid|Table. Default to Table.
- TABLE: columns — Client (avatar + name + type), GSTIN, Services (small pills),
  Next Deadline (type + date), Fee status (Paid/Unpaid badge), and a "•••" menu.
  Row click -> client detail. Clean zebra-free rows, hover highlight.
- GRID view: client cards with the same info, nicer for screenshots.

CLIENT DETAIL (/clients/:id):
- Header: big avatar, name, type, GSTIN + PAN (copyable), phone, "Active" badge,
  buttons: "Open in WhatsApp Bot", "Generate P&L".
- Tabs: Overview | Compliance | Documents | Fees.
  - Overview: key facts + a small timeline of recent AI activity for THIS client.
  - Compliance: this client's tasks as a list with StatusBadges + due dates + a
    "Send reminder" button (simulate: toast "Reminder sent via WhatsApp ✓").
  - Documents: this client's docs with source pill (WhatsApp/Email/Upload) + status;
    a "Request documents" button (simulate sending checklist).
  - Fees: this client's invoices, amounts, status, "Send payment link" button.
- Use real selectors from mockData filtered by clientId. Toasts via shadcn/ui (sonner).

Keep it crisp and scannable.
```

---

## STEP 5 — Compliance Calendar (deadlines + auto-reminders)

```
STEP 5 of 11 — Build the Compliance Calendar. This is the "never miss a deadline" hero.
Do ONLY this step. Use date-fns + mockData compliance tasks.

Page (/compliance):
1. PageHeader "Compliance Calendar" + subtitle "Every GST, TDS, ITR & ROC deadline across
   all clients — tracked automatically." Action button: "Auto-reminder settings".
2. A view toggle: Calendar | Timeline. Default Calendar.
3. CALENDAR VIEW: a monthly grid (current month). Each day cell shows colored dots/pills for
   tasks due that day (color by type/status). Today highlighted. Click a day -> a side panel
   (sheet) listing that day's tasks with client, type, status, and a "Reminders: client
   notified 7 days before" note. Statutory dates (11th GSTR-1, 20th GSTR-3B, 7th TDS) shown
   as faint background labels so it feels authentic.
4. TIMELINE VIEW: tasks grouped by "Overdue", "This week", "Next week", "Later" — each a
   list with client avatar, type pill, due-in-X-days, StatusBadge, and an auto-reminder
   status line ("✓ Client reminded 7 days before" / "⏳ Reminder scheduled for <date>").
5. Top strip of 3 small stats: Overdue (rose), Due this week (amber), Filed this month
   (emerald).
6. THE AUTOMATION MOMENT: a banner card "🤖 Munim auto-reminds every client 7 days, 3 days,
   and 1 day before their deadline — over WhatsApp + email. You did nothing." with a tiny
   illustration of a reminder being sent (animated).

Make overdue items impossible to miss. Smooth transitions between views.
```

---

## STEP 6 — WhatsApp Document Collection Bot

```
STEP 6 of 11 — Build the WhatsApp Document Collection Bot view. This sells "stop chasing
clients". Do ONLY this step.

Page (/documents):
Two-pane layout like a WhatsApp/inbox tool:
LEFT pane — conversation list: each client with last message preview, unread dot, and a
  status pill (e.g. "3/5 docs received", "Complete", "Awaiting reply"). Searchable.
RIGHT pane — a realistic WhatsApp-style CHAT for the selected client:
  - Green-tinted chat background, rounded bubbles, timestamps, double-tick read receipts.
  - The BOT (Munim) messages on one side, the client on the other.
  - Script a believable thread: Bot sends a friendly checklist for "GSTR-3B - May"
    ("Hi Patel ji 🙏 For May filing please share: 1) Sales register 2) Purchase bills
    3) Bank statement"). Client replies, sends image/PDF attachments (show file bubbles
    with thumbnails + filenames). Bot auto-replies "✓ Received — auto-filed under
    Patel Textiles / May 2026". Show a "Bot is typing…" indicator before bot replies.
  - A right rail "Auto-collected this month": list of files the bot filed, with the
    "Auto-filed" badge, grouped by client/period — proving the auto-organize claim.
A header strip: "🤖 247 documents auto-collected & filed this month — zero manual chasing."
Add a button "Send checklist to all pending clients" that triggers a toast + adds an entry
to the AI Activity feed.

It should genuinely look like a real WhatsApp business tool.
```

---

## STEP 7 — AI Invoice / Bill Extraction (the WOW moment)

```
STEP 7 of 11 — Build the AI Invoice/Bill Extraction page. THIS is the headline AI demo —
make it feel magical. Do ONLY this step.

Page (/extraction):
1. PageHeader "AI Invoice Extraction" + "Drop bills & invoices — Munim reads them in seconds."
2. A big DROP ZONE (dashed, friendly). It accepts drag/drop OR click — but since it's a demo,
   when the user drops/selects anything (or clicks "Try with sample bills"), we IGNORE the
   real file and run the SIMULATION with pre-written results.
3. SIMULATION sequence (this is the wow):
   - Show 3 sample bill thumbnails appear as "uploaded".
   - A processing overlay: animated scan-line moving over a bill thumbnail + status text
     cycling: "Reading document… → Detecting GSTIN… → Extracting line items… →
     Validating totals…" for ~1.8s each. Use Framer Motion.
   - Then REVEAL an extracted-data table per bill: Vendor, GSTIN, Invoice No, Date,
     Taxable Value, CGST, SGST, IGST, Total — each field with a small green "✓ 99%"
     confidence chip. Make the numbers add up correctly.
4. A summary bar: "3 bills processed in 4.2 seconds · ₹2,84,500 total · 100% auto-matched
   to Patel Textiles". Compare card: "Manual entry: ~25 min  →  Munim: 4 seconds" with a
   big time-saved highlight.
5. Buttons: "Push to accounting", "Assign to client" (dropdown), "Export to Tally/Excel"
   (simulate with toast). Adds an event to the AI Activity feed.

The reveal animation is the make-or-break. Smooth, confident, fast.
```

---

## STEP 8 — Fees & Payments automation

```
STEP 8 of 11 — Build the Fees & Payments page (auto invoicing + reminders). Do ONLY this
step. Use mockData invoices.

Page (/fees):
1. PageHeader "Fees & Payments". Top KPI row: Total Billed, Collected, Outstanding (rose),
   Collection rate (e.g. "91% on time" with a small ring/progress).
2. Tabs: All | Unpaid | Overdue | Paid.
3. INVOICE TABLE: Client (avatar), Invoice No, Amount (formatINR), Issued, Due, Status badge,
   Reminders (show 0–3 little bell icons filled), and an action: "Send payment link" /
   "Send reminder". Overdue rows flagged.
4. INVOICE DETAIL drawer (on row click): a clean invoice preview (firm letterhead "Sharma &
   Associates", line items, total, due date, a mock UPI/payment-link button "Pay ₹X") + a
   REMINDER TIMELINE showing the automation: "Invoice sent → Reminder 1 (7 days) → Reminder 2
   (14 days) → Reminder 3 (21 days)" with checkmarks for sent ones and "scheduled" for future.
5. AUTOMATION banner: "🤖 Munim sends the invoice, a one-tap payment link, and up to 3 polite
   reminders automatically — collection jumped from 60% to 91% on time." Animated.
6. "Send all pending links" button -> toast + AI Activity event.

Make the invoice preview look genuinely printable/real.
```

---

## STEP 9 — Client Onboarding Bot (KYC + e-sign engagement letter)

```
STEP 9 of 11 — Build the Client Onboarding pipeline. Do ONLY this step.

Page (/onboarding):
1. PageHeader "Client Onboarding" + "From first contact to signed engagement — fully
   automated." Action: "+ Start onboarding".
2. A KANBAN/PIPELINE with columns: Invited → KYC Collected → Docs Received →
   Engagement Letter Sent → Signed ✓ (Active). Each column has client cards (avatar, name,
   business type, time-in-stage). 2–3 cards per column. Drag is optional (a nice-to-have).
3. Click a card -> a STEPPER DETAIL view of that prospect's automated journey:
   Step 1 Invite (WhatsApp/email link sent) ✓
   Step 2 KYC form — show captured fields (Name, PAN, GSTIN, Address, Constitution) with
          "auto-validated PAN ✓ / GSTIN ✓" chips.
   Step 3 Document upload — list of KYC docs received via the bot.
   Step 4 Engagement Letter — show a generated letter preview (firm letterhead, scope of
          services, fee). A green "Digitally signed by <client> on <date>" stamp for signed
          ones; a "Awaiting signature" + "Resend" for pending.
   Step 5 Activated — "Client live in Munim ✓".
   Each completed step has a timestamp; show a progress line connecting them.
4. THE PITCH: a small stat — "Onboarding time: 2 weeks → 2 days. No paperwork, no
   back-and-forth." Adds events to AI Activity.

Clean, satisfying, clearly "hands-off".
```

---

## STEP 10 — Quarterly P&L auto-generation + Advisory

```
STEP 10 of 11 — Build the Reports & P&L page (advisory upsell engine). Do ONLY this step.
Use the P&L mock data for Patel Textiles + Recharts.

Page (/reports):
1. PageHeader "Reports & Advisory" + a client selector (default Patel Textiles) and a
   period selector (Q1–Q4 FY25-26). Action: "Generate P&L" -> brief 1.2s "Generating from
   accounting data…" simulation, then reveal.
2. KPI row: Revenue, Expenses, Net Profit, Profit Margin % — with QoQ deltas (green/red).
3. CHARTS (Recharts):
   - Revenue vs Expenses by quarter (grouped bars).
   - Net profit trend (area/line).
   - Expense breakdown (donut by category).
4. A clean P&L STATEMENT table (Revenue, COGS, Gross Profit, Operating Expenses by line,
   Net Profit) with formatINR + tabular-nums, looking like a real statement.
5. 🤖 AI ADVISORY INSIGHTS card (the upsell): 3–4 plain-English insights auto-generated, e.g.
   "Marketing spend up 32% QoQ but revenue up only 8% — review ROI.",
   "Gross margin improved to 41% — pricing change is working.",
   "GST input credit ₹1.2L unclaimed — recover before year-end."
   Each with an icon + a "Discuss with client" button. Caption: "Turn compliance into
   advisory revenue — Munim drafts the insights, you bill for the advice."
6. Buttons: "Export PDF", "Email to client" (simulate).

This page should look like something a CA proudly sends to clients.
```

---

## STEP 11 — Client Portal ("Where is my filing?") + final polish

```
STEP 11 of 11 — Build the client-facing portal and do a global polish pass. Do ONLY this step.

A) CLIENT PORTAL (/portal): a DIFFERENT, simpler skin (this is what the CA's *client* sees,
   so it should feel like a clean client app, lighter chrome, no firm sidebar).
   - Top: client greeting "Hello, Patel Textiles 👋" + firm badge "Powered by Sharma &
     Associates · Munim".
   - "Your Filing Status" card: a friendly timeline — GSTR-1 (Filed ✓ on date),
     GSTR-3B (In Progress — "with your CA"), ITR (Upcoming), each with plain-language status.
     This directly answers "mera filing hua?" — the whole point.
   - "Documents needed from you": list with upload buttons (simulate) so they self-serve.
   - "Your invoices": outstanding fee with a "Pay now" button.
   - "Ask your CA" chat box (mock).
   Add a button on the main app's sidebar/topbar to open this portal in a new route.

B) GLOBAL POLISH PASS:
   - Ensure consistent spacing, fonts, badges, shadows across ALL pages.
   - Add page-load stagger animations everywhere they're missing.
   - Add empty/loading states where relevant.
   - Make sure the AI Activity feed is shared and updates from actions across modules.
   - Responsive check for a 13–15" laptop demo + tablet.
   - Add a subtle favicon + the "Munim" page <title>.
   - Final pass on the Dashboard so it's the strongest possible first impression.

Then give me a short list of any rough edges you'd refine if we had more time.
```

---

## 4. Bonus — your 60-second live demo script

When you show a client, follow the *story*, not the menu:

1. **Open Dashboard.** "This is your whole practice on one screen. 24 clients, every deadline, what's pending — and on the right, the AI is *already working* — see, it just reminded Patel Textiles." (Let the feed tick.)
2. **Compliance Calendar.** "You'll never miss a GSTR-3B again. Munim reminds every client 7, 3, and 1 day before — automatically. You did nothing."
3. **WhatsApp Bot.** "No more chasing on WhatsApp. The bot asks, collects, and files documents by client and month. 247 docs this month — untouched by you."
4. **Invoice Extraction.** *(The wow.)* "Watch this." Drop sample bills. "25 minutes of typing → 4 seconds."
5. **Fees.** "It bills, sends the payment link, and chases politely. Collection went 60% → 91%."
6. **P&L + Advisory.** "And here's how you make *more*: auto P&L plus AI insights you bill as advisory."
7. **Client Portal.** "And your clients stop calling to ask 'mera filing hua?' — they just check here."

Close: **"Same team. Double the clients. Zero missed deadlines."**

---

## 5. Tips while building

- If your AI tool drifts or forgets the design, paste the **DESIGN SYSTEM** block from the Master Context again before the next step.
- Keep a `DONE.md` noting which steps are complete — paste it after the Master Context when a session resets.
- Don't add real APIs/keys for the demo. If a client asks "is the AI real?", say: *"This is the experience; the live version plugs into GSTN, your accounting software, and a vision model for extraction."*
- After Step 11, take clean screenshots of Dashboard + Extraction + Calendar for your pitch deck.

*Built for: Sharma & Associates demo · Rename, recolor, and reorder freely.*
