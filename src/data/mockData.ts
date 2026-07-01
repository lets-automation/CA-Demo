/**
 * Munim — central mock-data world.
 * Every page reads from THIS module. No real APIs; all data is static and typed.
 *
 * All dates are kept relative to a fixed TODAY so the demo always looks "current".
 */

// ---------------------------------------------------------------------------
// Fixed clock + date helpers
// ---------------------------------------------------------------------------

/** The demo's "now". Everything time-relative is computed from this. */
export const TODAY = new Date("2026-06-07T09:30:00+05:30");

/** ISO date (YYYY-MM-DD) for an offset in days from TODAY. */
function iso(daysFromToday: number): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

/** Whole days from TODAY to the given ISO date (negative = past). */
export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate + "T00:00:00+05:30");
  const base = new Date(TODAY.toISOString().slice(0, 10) + "T00:00:00+05:30");
  return Math.round((target.getTime() - base.getTime()) / 86_400_000);
}

/** Human "in 3 days" / "today" / "2 days ago" from an ISO date. */
export function relativeDay(isoDate: string): string {
  const d = daysUntil(isoDate);
  if (d === 0) return "today";
  if (d === 1) return "tomorrow";
  if (d === -1) return "yesterday";
  if (d > 1) return `in ${d} days`;
  return `${Math.abs(d)} days ago`;
}

// ---------------------------------------------------------------------------
// INR formatting (Indian comma grouping)
// ---------------------------------------------------------------------------

/** 145000 -> "₹1,45,000". Negative and decimals handled. */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const s = Math.abs(rounded).toString();
  let grouped: string;
  if (s.length <= 3) {
    grouped = s;
  } else {
    const last3 = s.slice(-3);
    const rest = s.slice(0, -3);
    grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
  }
  return `${sign}₹${grouped}`;
}

/** Compact INR for KPIs: 284500 -> "₹2.85L", 12000000 -> "₹1.20Cr". */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_00_00_000) return `${sign}₹${(abs / 1_00_00_000).toFixed(2)}Cr`;
  if (abs >= 1_00_000) return `${sign}₹${(abs / 1_00_000).toFixed(2)}L`;
  if (abs >= 1_000) return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return formatINR(amount);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ClientType = "Pvt Ltd" | "LLP" | "Proprietor" | "Individual" | "Partnership";
export type ServiceType = "GST" | "TDS" | "ITR" | "ROC" | "Advisory";

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  gstin: string;
  pan: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  avatarInitials: string;
  status: "Active";
  services: ServiceType[];
  feeAnnual: number;
  onboardedDate: string; // ISO
}

export type ComplianceType =
  | "GSTR-1"
  | "GSTR-3B"
  | "TDS 24Q"
  | "TDS 26Q"
  | "ITR"
  | "AOC-4"
  | "MGT-7"
  | "Advance Tax";

export type ComplianceStatus =
  | "Filed"
  | "In Progress"
  | "Pending Docs"
  | "Overdue"
  | "Upcoming";

export interface ComplianceTask {
  id: string;
  clientId: string;
  type: ComplianceType;
  period: string;
  dueDate: string; // ISO
  status: ComplianceStatus;
  assignedTo: string;
}

export type DocType = "Bank Statement" | "Sales Register" | "Purchase Bills" | "Form 16" | "Invoice" | "KYC" | "Other";
export type DocStatus = "Received" | "Pending" | "Auto-filed";
export type DocSource = "WhatsApp" | "Email" | "Upload";

export interface DocItem {
  id: string;
  clientId: string;
  name: string;
  type: DocType;
  status: DocStatus;
  source: DocSource;
  receivedAt: string; // ISO datetime or "" if pending
  sizeKb: number;
}

export type InvoiceStatus = "Paid" | "Unpaid" | "Overdue";

export interface Invoice {
  id: string;
  clientId: string;
  invoiceNo: string;
  amount: number;
  issuedDate: string; // ISO
  dueDate: string; // ISO
  status: InvoiceStatus;
  remindersSent: number; // 0-3
  paymentLink: string;
  paidDate?: string; // ISO when status === "Paid"
}

export interface ActivityEvent {
  id: string;
  icon: string; // emoji
  text: string;
  timeAgo: string;
  module: "Compliance" | "Documents" | "Extraction" | "Fees" | "Onboarding" | "Reports";
}

export interface QuarterPnL {
  quarter: string; // "Q1 FY25-26"
  revenue: number;
  cogs: number;
  expenses: { category: string; amount: number }[];
  netProfit: number;
}

export interface MonthlyRevenue {
  month: string; // "Jun"
  revenue: number;
  lastYear: number;
}

// ---------------------------------------------------------------------------
// Team (for assignedTo)
// ---------------------------------------------------------------------------

export const team = [
  "CA Rajesh Sharma",
  "Priya Nair",
  "Amit Joshi",
  "Neha Patel",
  "Karan Shah",
] as const;

// ---------------------------------------------------------------------------
// A) CLIENTS (24)
// ---------------------------------------------------------------------------

export const clients: Client[] = [
  { id: "c1", name: "Patel Textiles Pvt Ltd", type: "Pvt Ltd", gstin: "24AABCP1429F1Z5", pan: "AABCP1429F", contactName: "Hiren Patel", phone: "+91 98250 14290", email: "accounts@pateltextiles.in", city: "Ahmedabad", avatarInitials: "PT", status: "Active", services: ["GST", "TDS", "ITR", "ROC", "Advisory"], feeAnnual: 540000, onboardedDate: "2021-04-12" },
  { id: "c2", name: "Shah Enterprises", type: "Partnership", gstin: "24AAEFS6621K1Z3", pan: "AAEFS6621K", contactName: "Bhavesh Shah", phone: "+91 99090 22134", email: "bhavesh@shahent.com", city: "Ahmedabad", avatarInitials: "SE", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 180000, onboardedDate: "2022-06-01" },
  { id: "c3", name: "Meera Boutique", type: "Proprietor", gstin: "24ABFPM3344L1Z9", pan: "ABFPM3344L", contactName: "Meera Joshi", phone: "+91 98795 55621", email: "meera.boutique@gmail.com", city: "Gandhinagar", avatarInitials: "MB", status: "Active", services: ["GST", "ITR"], feeAnnual: 72000, onboardedDate: "2023-02-20" },
  { id: "c4", name: "Krishna Traders", type: "Proprietor", gstin: "24AAGPK8812M1Z1", pan: "AAGPK8812M", contactName: "Kishan Mehta", phone: "+91 97250 88123", email: "krishnatraders.amd@gmail.com", city: "Ahmedabad", avatarInitials: "KT", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 120000, onboardedDate: "2020-11-05" },
  { id: "c5", name: "Dr. Amit Desai", type: "Individual", gstin: "—", pan: "AKDPD2291Q", contactName: "Dr. Amit Desai", phone: "+91 98240 71190", email: "dr.amitdesai@gmail.com", city: "Ahmedabad", avatarInitials: "AD", status: "Active", services: ["ITR", "Advisory"], feeAnnual: 60000, onboardedDate: "2019-07-18" },
  { id: "c6", name: "Verma Constructions", type: "Pvt Ltd", gstin: "24AADCV9087H1Z7", pan: "AADCV9087H", contactName: "Rohit Verma", phone: "+91 99780 30021", email: "rohit@vermaconstructions.in", city: "Vadodara", avatarInitials: "VC", status: "Active", services: ["GST", "TDS", "ITR", "ROC"], feeAnnual: 420000, onboardedDate: "2021-09-30" },
  { id: "c7", name: "Zenith Software LLP", type: "LLP", gstin: "24AAFFZ4456P1Z2", pan: "AAFFZ4456P", contactName: "Nidhi Rao", phone: "+91 90990 12345", email: "finance@zenithsoft.io", city: "Ahmedabad", avatarInitials: "ZS", status: "Active", services: ["GST", "TDS", "ITR", "ROC", "Advisory"], feeAnnual: 360000, onboardedDate: "2022-01-10" },
  { id: "c8", name: "Gokul Dairy", type: "Partnership", gstin: "24AAHFG2210R1Z8", pan: "AAHFG2210R", contactName: "Manoj Prajapati", phone: "+91 98985 44120", email: "gokuldairy.coop@gmail.com", city: "Anand", avatarInitials: "GD", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 240000, onboardedDate: "2020-05-22" },
  { id: "c9", name: "Riya Fashion House", type: "Proprietor", gstin: "24ABGPR5567N1Z4", pan: "ABGPR5567N", contactName: "Riya Kapadia", phone: "+91 97240 66781", email: "riyafashionhouse@gmail.com", city: "Surat", avatarInitials: "RF", status: "Active", services: ["GST", "ITR"], feeAnnual: 96000, onboardedDate: "2023-08-14" },
  { id: "c10", name: "Sterling Pharma Pvt Ltd", type: "Pvt Ltd", gstin: "24AADCS1190J1Z6", pan: "AADCS1190J", contactName: "Dr. Sanjay Iyer", phone: "+91 98255 90011", email: "accounts@sterlingpharma.co.in", city: "Ahmedabad", avatarInitials: "SP", status: "Active", services: ["GST", "TDS", "ITR", "ROC", "Advisory"], feeAnnual: 600000, onboardedDate: "2019-12-03" },
  { id: "c11", name: "Anand Motors", type: "Proprietor", gstin: "24AAPPA7723G1Z0", pan: "AAPPA7723G", contactName: "Anand Solanki", phone: "+91 99245 11782", email: "anandmotors.svc@gmail.com", city: "Rajkot", avatarInitials: "AM", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 150000, onboardedDate: "2021-03-19" },
  { id: "c12", name: "Nirvana Interiors LLP", type: "LLP", gstin: "24AAGFN6654T1Z9", pan: "AAGFN6654T", contactName: "Pooja Thakkar", phone: "+91 90160 77234", email: "studio@nirvanainteriors.in", city: "Ahmedabad", avatarInitials: "NI", status: "Active", services: ["GST", "TDS", "ITR", "ROC"], feeAnnual: 300000, onboardedDate: "2022-10-08" },
  { id: "c13", name: "Bhavna Jewellers", type: "Partnership", gstin: "24AAIFB3398C1Z5", pan: "AAIFB3398C", contactName: "Bhavna Soni", phone: "+91 98980 23491", email: "bhavnajewellers@gmail.com", city: "Surat", avatarInitials: "BJ", status: "Active", services: ["GST", "ITR"], feeAnnual: 132000, onboardedDate: "2020-08-27" },
  { id: "c14", name: "Trinetra Exports", type: "Pvt Ltd", gstin: "24AACCT5512D1Z3", pan: "AACCT5512D", contactName: "Kunal Bhatt", phone: "+91 99099 88231", email: "exports@trinetra.co.in", city: "Ahmedabad", avatarInitials: "TE", status: "Active", services: ["GST", "TDS", "ITR", "ROC", "Advisory"], feeAnnual: 480000, onboardedDate: "2021-06-15" },
  { id: "c15", name: "Dr. Sneha Mehta", type: "Individual", gstin: "—", pan: "AOFPM1145B", contactName: "Dr. Sneha Mehta", phone: "+91 98256 33410", email: "sneha.mehta.dr@gmail.com", city: "Ahmedabad", avatarInitials: "SM", status: "Active", services: ["ITR"], feeAnnual: 45000, onboardedDate: "2022-07-29" },
  { id: "c16", name: "Kalpataru Foods", type: "Pvt Ltd", gstin: "24AADCK4421L1Z2", pan: "AADCK4421L", contactName: "Jignesh Patel", phone: "+91 98240 55129", email: "finance@kalpatarufoods.in", city: "Mehsana", avatarInitials: "KF", status: "Active", services: ["GST", "TDS", "ITR", "ROC"], feeAnnual: 390000, onboardedDate: "2020-02-11" },
  { id: "c17", name: "Surya Electricals", type: "Proprietor", gstin: "24AASPS9920E1Z7", pan: "AASPS9920E", contactName: "Suresh Yadav", phone: "+91 97270 41123", email: "suryaelectricals.amd@gmail.com", city: "Ahmedabad", avatarInitials: "SE", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 108000, onboardedDate: "2023-01-05" },
  { id: "c18", name: "Oceanic Logistics LLP", type: "LLP", gstin: "24AAHFO2278K1Z1", pan: "AAHFO2278K", contactName: "Faisal Khan", phone: "+91 90990 33445", email: "ops@oceaniclogistics.in", city: "Kandla", avatarInitials: "OL", status: "Active", services: ["GST", "TDS", "ITR", "ROC"], feeAnnual: 330000, onboardedDate: "2021-11-22" },
  { id: "c19", name: "Maple Cafe", type: "Proprietor", gstin: "24ABMPC7781H1Z6", pan: "ABMPC7781H", contactName: "Devang Shah", phone: "+91 98795 12098", email: "hello@maplecafe.in", city: "Ahmedabad", avatarInitials: "MC", status: "Active", services: ["GST", "ITR"], feeAnnual: 84000, onboardedDate: "2023-05-30" },
  { id: "c20", name: "Vandana Textiles", type: "Partnership", gstin: "24AAJFV1102M1Z4", pan: "AAJFV1102M", contactName: "Vandana Agarwal", phone: "+91 99250 67712", email: "vandanatextiles.surat@gmail.com", city: "Surat", avatarInitials: "VT", status: "Active", services: ["GST", "TDS", "ITR"], feeAnnual: 210000, onboardedDate: "2020-09-09" },
  { id: "c21", name: "Quantum Analytics Pvt Ltd", type: "Pvt Ltd", gstin: "24AADCQ8834P1Z8", pan: "AADCQ8834P", contactName: "Sahil Verma", phone: "+91 90160 90011", email: "accounts@quantumanalytics.ai", city: "Gandhinagar", avatarInitials: "QA", status: "Active", services: ["GST", "TDS", "ITR", "ROC", "Advisory"], feeAnnual: 450000, onboardedDate: "2022-03-17" },
  { id: "c22", name: "Rajhans Builders", type: "Pvt Ltd", gstin: "24AADCR2256F1Z0", pan: "AADCR2256F", contactName: "Mahesh Rajhans", phone: "+91 98250 77810", email: "office@rajhansbuilders.in", city: "Vadodara", avatarInitials: "RB", status: "Active", services: ["GST", "TDS", "ITR", "ROC"], feeAnnual: 510000, onboardedDate: "2019-10-14" },
  { id: "c23", name: "Hetal Stationery", type: "Proprietor", gstin: "24ABHPS4490C1Z2", pan: "ABHPS4490C", contactName: "Hetal Parmar", phone: "+91 97250 33219", email: "hetalstationery@gmail.com", city: "Ahmedabad", avatarInitials: "HS", status: "Active", services: ["GST", "ITR"], feeAnnual: 66000, onboardedDate: "2023-09-21" },
  { id: "c24", name: "Gujarat Agro Mills", type: "Partnership", gstin: "24AAKFG5567R1Z9", pan: "AAKFG5567R", contactName: "Pravin Chaudhary", phone: "+91 98985 11203", email: "accounts@gujaratagro.in", city: "Mehsana", avatarInitials: "GA", status: "Active", services: ["GST", "TDS", "ITR", "Advisory"], feeAnnual: 285000, onboardedDate: "2021-01-28" },
];

// ---------------------------------------------------------------------------
// B) COMPLIANCE TASKS (60) — due dates spread around TODAY
// ---------------------------------------------------------------------------

export const complianceTasks: ComplianceTask[] = [
  // --- Overdue (missed) ---
  { id: "t1", clientId: "c4", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Overdue", assignedTo: "Amit Joshi" },
  { id: "t2", clientId: "c8", type: "TDS 26Q", period: "Q4 FY25-26", dueDate: iso(-7), status: "Overdue", assignedTo: "Neha Patel" },
  { id: "t3", clientId: "c17", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Overdue", assignedTo: "Karan Shah" },
  { id: "t4", clientId: "c19", type: "GSTR-1", period: "Apr 2026", dueDate: iso(-27), status: "Overdue", assignedTo: "Priya Nair" },
  { id: "t5", clientId: "c13", type: "TDS 26Q", period: "Q4 FY25-26", dueDate: iso(-7), status: "Overdue", assignedTo: "Neha Patel" },

  // --- Due this week (Upcoming / In Progress / Pending Docs) ---
  { id: "t6", clientId: "c1", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "In Progress", assignedTo: "Priya Nair" },
  { id: "t7", clientId: "c2", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "Pending Docs", assignedTo: "Amit Joshi" },
  { id: "t8", clientId: "c6", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "In Progress", assignedTo: "Karan Shah" },
  { id: "t9", clientId: "c7", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t10", clientId: "c10", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "Pending Docs", assignedTo: "Neha Patel" },
  { id: "t11", clientId: "c14", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "In Progress", assignedTo: "Amit Joshi" },
  { id: "t12", clientId: "c5", type: "Advance Tax", period: "Q1 FY26-27", dueDate: iso(8), status: "Upcoming", assignedTo: "CA Rajesh Sharma" },
  { id: "t13", clientId: "c10", type: "Advance Tax", period: "Q1 FY26-27", dueDate: iso(8), status: "Upcoming", assignedTo: "CA Rajesh Sharma" },
  { id: "t14", clientId: "c21", type: "Advance Tax", period: "Q1 FY26-27", dueDate: iso(8), status: "Pending Docs", assignedTo: "Priya Nair" },

  // --- Next week ---
  { id: "t15", clientId: "c1", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t16", clientId: "c2", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Amit Joshi" },
  { id: "t17", clientId: "c3", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t18", clientId: "c4", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Pending Docs", assignedTo: "Amit Joshi" },
  { id: "t19", clientId: "c6", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Karan Shah" },
  { id: "t20", clientId: "c7", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t21", clientId: "c9", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t22", clientId: "c10", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t23", clientId: "c11", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Karan Shah" },
  { id: "t24", clientId: "c12", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Amit Joshi" },
  { id: "t25", clientId: "c14", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Amit Joshi" },
  { id: "t26", clientId: "c16", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Karan Shah" },

  // --- Later this month / month-end ---
  { id: "t27", clientId: "c18", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t28", clientId: "c20", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t29", clientId: "c21", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t30", clientId: "c22", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Karan Shah" },
  { id: "t31", clientId: "c24", type: "GSTR-3B", period: "May 2026", dueDate: iso(13), status: "Upcoming", assignedTo: "Amit Joshi" },
  { id: "t32", clientId: "c1", type: "TDS 24Q", period: "Q1 FY26-27", dueDate: iso(24), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t33", clientId: "c6", type: "TDS 26Q", period: "Q1 FY26-27", dueDate: iso(24), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t34", clientId: "c10", type: "TDS 24Q", period: "Q1 FY26-27", dueDate: iso(24), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t35", clientId: "c7", type: "AOC-4", period: "FY 2024-25", dueDate: iso(21), status: "Pending Docs", assignedTo: "Karan Shah" },
  { id: "t36", clientId: "c16", type: "AOC-4", period: "FY 2024-25", dueDate: iso(26), status: "Upcoming", assignedTo: "Karan Shah" },

  // --- ITR season (late July) ---
  { id: "t37", clientId: "c5", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "CA Rajesh Sharma" },
  { id: "t38", clientId: "c15", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "Priya Nair" },
  { id: "t39", clientId: "c3", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "Amit Joshi" },
  { id: "t40", clientId: "c9", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "Neha Patel" },
  { id: "t41", clientId: "c19", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "Karan Shah" },
  { id: "t42", clientId: "c23", type: "ITR", period: "FY 2025-26", dueDate: iso(54), status: "Upcoming", assignedTo: "Amit Joshi" },

  // --- Already filed (prior period) ---
  { id: "t43", clientId: "c1", type: "GSTR-1", period: "Apr 2026", dueDate: iso(-27), status: "Filed", assignedTo: "Priya Nair" },
  { id: "t44", clientId: "c2", type: "GSTR-1", period: "Apr 2026", dueDate: iso(-27), status: "Filed", assignedTo: "Amit Joshi" },
  { id: "t45", clientId: "c1", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Priya Nair" },
  { id: "t46", clientId: "c6", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Karan Shah" },
  { id: "t47", clientId: "c7", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Priya Nair" },
  { id: "t48", clientId: "c10", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Neha Patel" },
  { id: "t49", clientId: "c14", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Amit Joshi" },
  { id: "t50", clientId: "c16", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Karan Shah" },
  { id: "t51", clientId: "c21", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Priya Nair" },
  { id: "t52", clientId: "c22", type: "GSTR-3B", period: "Apr 2026", dueDate: iso(-18), status: "Filed", assignedTo: "Karan Shah" },
  { id: "t53", clientId: "c1", type: "TDS 26Q", period: "Q4 FY25-26", dueDate: iso(-7), status: "Filed", assignedTo: "Neha Patel" },
  { id: "t54", clientId: "c10", type: "TDS 26Q", period: "Q4 FY25-26", dueDate: iso(-7), status: "Filed", assignedTo: "Neha Patel" },
  { id: "t55", clientId: "c12", type: "GSTR-1", period: "Apr 2026", dueDate: iso(-27), status: "Filed", assignedTo: "Amit Joshi" },
  { id: "t56", clientId: "c24", type: "GSTR-1", period: "Apr 2026", dueDate: iso(-27), status: "Filed", assignedTo: "Amit Joshi" },

  // --- A few more in-flight this cycle ---
  { id: "t57", clientId: "c12", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "In Progress", assignedTo: "Amit Joshi" },
  { id: "t58", clientId: "c16", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "Pending Docs", assignedTo: "Karan Shah" },
  { id: "t59", clientId: "c21", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "In Progress", assignedTo: "Priya Nair" },
  { id: "t60", clientId: "c22", type: "GSTR-1", period: "May 2026", dueDate: iso(4), status: "Pending Docs", assignedTo: "Karan Shah" },
];

// ---------------------------------------------------------------------------
// C) DOCUMENTS (40)
// ---------------------------------------------------------------------------

export const documents: DocItem[] = [
  { id: "d1", clientId: "c1", name: "Bank Statement - May", type: "Bank Statement", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T11:20", sizeKb: 842 },
  { id: "d2", clientId: "c1", name: "Sales Register - May", type: "Sales Register", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T11:22", sizeKb: 318 },
  { id: "d3", clientId: "c1", name: "Purchase Bills - May", type: "Purchase Bills", status: "Received", source: "WhatsApp", receivedAt: iso(-1) + "T09:05", sizeKb: 1260 },
  { id: "d4", clientId: "c2", name: "Sales Register - May", type: "Sales Register", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d5", clientId: "c2", name: "Bank Statement - May", type: "Bank Statement", status: "Received", source: "Email", receivedAt: iso(-3) + "T16:40", sizeKb: 754 },
  { id: "d6", clientId: "c3", name: "Sales Invoices - May", type: "Invoice", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d7", clientId: "c4", name: "Purchase Bills - Apr", type: "Purchase Bills", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d8", clientId: "c4", name: "Bank Statement - Apr", type: "Bank Statement", status: "Received", source: "Upload", receivedAt: iso(-6) + "T13:10", sizeKb: 690 },
  { id: "d9", clientId: "c5", name: "Form 16", type: "Form 16", status: "Received", source: "Email", receivedAt: iso(-9) + "T10:00", sizeKb: 210 },
  { id: "d10", clientId: "c6", name: "Sales Register - May", type: "Sales Register", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T12:15", sizeKb: 402 },
  { id: "d11", clientId: "c6", name: "TDS Working - Q1", type: "Other", status: "Received", source: "Email", receivedAt: iso(-1) + "T18:25", sizeKb: 156 },
  { id: "d12", clientId: "c7", name: "Purchase Bills - May", type: "Purchase Bills", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T15:30", sizeKb: 980 },
  { id: "d13", clientId: "c7", name: "Bank Statement - May", type: "Bank Statement", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T15:31", sizeKb: 612 },
  { id: "d14", clientId: "c8", name: "Sales Register - May", type: "Sales Register", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d15", clientId: "c8", name: "TDS Challans - Q4", type: "Other", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d16", clientId: "c9", name: "Sales Invoices - May", type: "Invoice", status: "Received", source: "WhatsApp", receivedAt: iso(-1) + "T11:50", sizeKb: 540 },
  { id: "d17", clientId: "c10", name: "Bank Statement - May", type: "Bank Statement", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-3) + "T08:45", sizeKb: 905 },
  { id: "d18", clientId: "c10", name: "Purchase Bills - May", type: "Purchase Bills", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d19", clientId: "c11", name: "Sales Register - May", type: "Sales Register", status: "Received", source: "Upload", receivedAt: iso(-4) + "T14:05", sizeKb: 288 },
  { id: "d20", clientId: "c12", name: "Purchase Bills - May", type: "Purchase Bills", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T10:12", sizeKb: 1124 },
  { id: "d21", clientId: "c12", name: "ROC Docs - AOC-4", type: "Other", status: "Pending", source: "Email", receivedAt: "", sizeKb: 0 },
  { id: "d22", clientId: "c13", name: "Sales Invoices - May", type: "Invoice", status: "Received", source: "WhatsApp", receivedAt: iso(-1) + "T17:35", sizeKb: 466 },
  { id: "d23", clientId: "c14", name: "Export Invoices - May", type: "Invoice", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T09:55", sizeKb: 832 },
  { id: "d24", clientId: "c14", name: "Bank Statement - May", type: "Bank Statement", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T09:56", sizeKb: 720 },
  { id: "d25", clientId: "c15", name: "Form 16", type: "Form 16", status: "Pending", source: "Email", receivedAt: "", sizeKb: 0 },
  { id: "d26", clientId: "c16", name: "Sales Register - May", type: "Sales Register", status: "Received", source: "WhatsApp", receivedAt: iso(-1) + "T12:40", sizeKb: 372 },
  { id: "d27", clientId: "c16", name: "Purchase Bills - May", type: "Purchase Bills", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d28", clientId: "c17", name: "Bank Statement - Apr", type: "Bank Statement", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d29", clientId: "c18", name: "Freight Invoices - May", type: "Invoice", status: "Received", source: "Email", receivedAt: iso(-2) + "T19:10", sizeKb: 654 },
  { id: "d30", clientId: "c19", name: "Sales Register - May", type: "Sales Register", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d31", clientId: "c20", name: "Purchase Bills - May", type: "Purchase Bills", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-3) + "T11:00", sizeKb: 1010 },
  { id: "d32", clientId: "c21", name: "Bank Statement - May", type: "Bank Statement", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-2) + "T13:48", sizeKb: 588 },
  { id: "d33", clientId: "c21", name: "Sales Register - May", type: "Sales Register", status: "Received", source: "WhatsApp", receivedAt: iso(-1) + "T10:20", sizeKb: 344 },
  { id: "d34", clientId: "c22", name: "Purchase Bills - May", type: "Purchase Bills", status: "Pending", source: "WhatsApp", receivedAt: "", sizeKb: 0 },
  { id: "d35", clientId: "c22", name: "Bank Statement - May", type: "Bank Statement", status: "Received", source: "Upload", receivedAt: iso(-5) + "T15:25", sizeKb: 802 },
  { id: "d36", clientId: "c23", name: "Sales Invoices - May", type: "Invoice", status: "Received", source: "WhatsApp", receivedAt: iso(-2) + "T16:05", sizeKb: 232 },
  { id: "d37", clientId: "c24", name: "Sales Register - May", type: "Sales Register", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-3) + "T09:30", sizeKb: 456 },
  { id: "d38", clientId: "c24", name: "Purchase Bills - May", type: "Purchase Bills", status: "Auto-filed", source: "WhatsApp", receivedAt: iso(-3) + "T09:32", sizeKb: 1188 },
  { id: "d39", clientId: "c10", name: "Form 16A - Q4", type: "Form 16", status: "Auto-filed", source: "Email", receivedAt: iso(-8) + "T11:15", sizeKb: 198 },
  { id: "d40", clientId: "c1", name: "Form 16A - Q4", type: "Form 16", status: "Auto-filed", source: "Email", receivedAt: iso(-8) + "T11:18", sizeKb: 204 },
];

// ---------------------------------------------------------------------------
// D) INVOICES / FEES (20)
// ---------------------------------------------------------------------------

export const invoices: Invoice[] = [
  { id: "i1", clientId: "c1", invoiceNo: "SA/26-27/001", amount: 135000, issuedDate: iso(-12), dueDate: iso(18), status: "Unpaid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA001" },
  { id: "i2", clientId: "c10", invoiceNo: "SA/26-27/002", amount: 150000, issuedDate: iso(-12), dueDate: iso(18), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA002", paidDate: iso(-4) },
  { id: "i3", clientId: "c14", invoiceNo: "SA/26-27/003", amount: 120000, issuedDate: iso(-30), dueDate: iso(-2), status: "Overdue", remindersSent: 3, paymentLink: "https://pay.munim.in/SA003" },
  { id: "i4", clientId: "c6", invoiceNo: "SA/26-27/004", amount: 105000, issuedDate: iso(-10), dueDate: iso(20), status: "Unpaid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA004" },
  { id: "i5", clientId: "c7", invoiceNo: "SA/26-27/005", amount: 90000, issuedDate: iso(-14), dueDate: iso(16), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA005", paidDate: iso(-6) },
  { id: "i6", clientId: "c22", invoiceNo: "SA/26-27/006", amount: 127500, issuedDate: iso(-35), dueDate: iso(-5), status: "Overdue", remindersSent: 2, paymentLink: "https://pay.munim.in/SA006" },
  { id: "i7", clientId: "c2", invoiceNo: "SA/26-27/007", amount: 45000, issuedDate: iso(-8), dueDate: iso(22), status: "Unpaid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA007" },
  { id: "i8", clientId: "c16", invoiceNo: "SA/26-27/008", amount: 97500, issuedDate: iso(-9), dueDate: iso(21), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA008", paidDate: iso(-1) },
  { id: "i9", clientId: "c21", invoiceNo: "SA/26-27/009", amount: 112500, issuedDate: iso(-11), dueDate: iso(19), status: "Unpaid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA009" },
  { id: "i10", clientId: "c12", invoiceNo: "SA/26-27/010", amount: 75000, issuedDate: iso(-28), dueDate: iso(2), status: "Unpaid", remindersSent: 2, paymentLink: "https://pay.munim.in/SA010" },
  { id: "i11", clientId: "c18", invoiceNo: "SA/26-27/011", amount: 82500, issuedDate: iso(-13), dueDate: iso(17), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA011", paidDate: iso(-3) },
  { id: "i12", clientId: "c24", invoiceNo: "SA/26-27/012", amount: 71250, issuedDate: iso(-40), dueDate: iso(-10), status: "Overdue", remindersSent: 3, paymentLink: "https://pay.munim.in/SA012" },
  { id: "i13", clientId: "c8", invoiceNo: "SA/26-27/013", amount: 60000, issuedDate: iso(-7), dueDate: iso(23), status: "Unpaid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA013" },
  { id: "i14", clientId: "c4", invoiceNo: "SA/26-27/014", amount: 30000, issuedDate: iso(-15), dueDate: iso(15), status: "Paid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA014", paidDate: iso(-2) },
  { id: "i15", clientId: "c20", invoiceNo: "SA/26-27/015", amount: 52500, issuedDate: iso(-9), dueDate: iso(21), status: "Unpaid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA015" },
  { id: "i16", clientId: "c11", invoiceNo: "SA/26-27/016", amount: 37500, issuedDate: iso(-6), dueDate: iso(24), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA016", paidDate: iso(-1) },
  { id: "i17", clientId: "c13", invoiceNo: "SA/26-27/017", amount: 33000, issuedDate: iso(-32), dueDate: iso(-2), status: "Overdue", remindersSent: 2, paymentLink: "https://pay.munim.in/SA017" },
  { id: "i18", clientId: "c5", invoiceNo: "SA/26-27/018", amount: 15000, issuedDate: iso(-5), dueDate: iso(25), status: "Paid", remindersSent: 0, paymentLink: "https://pay.munim.in/SA018", paidDate: iso(0) },
  { id: "i19", clientId: "c9", invoiceNo: "SA/26-27/019", amount: 24000, issuedDate: iso(-9), dueDate: iso(21), status: "Unpaid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA019" },
  { id: "i20", clientId: "c17", invoiceNo: "SA/26-27/020", amount: 27000, issuedDate: iso(-20), dueDate: iso(10), status: "Unpaid", remindersSent: 1, paymentLink: "https://pay.munim.in/SA020" },
];

// ---------------------------------------------------------------------------
// E) AI ACTIVITY FEED (15, newest first)
// ---------------------------------------------------------------------------

export const activityFeed: ActivityEvent[] = [
  { id: "a1", icon: "🔔", text: "Reminder sent to Patel Textiles for GSTR-3B (due in 3 days)", timeAgo: "2m ago", module: "Compliance" },
  { id: "a2", icon: "📑", text: "Extracted 14 line items from Shah Enterprises purchase bills", timeAgo: "8m ago", module: "Extraction" },
  { id: "a3", icon: "📥", text: "Auto-filed 'Bank Statement - May' for Krishna Traders", timeAgo: "21m ago", module: "Documents" },
  { id: "a4", icon: "✍️", text: "Engagement letter signed by Riya Fashion House", timeAgo: "44m ago", module: "Onboarding" },
  { id: "a5", icon: "💳", text: "Payment received — ₹1,50,000 from Sterling Pharma", timeAgo: "1h ago", module: "Fees" },
  { id: "a6", icon: "🔔", text: "Reminder sent to Krishna Traders for overdue GSTR-3B (Apr)", timeAgo: "1h ago", module: "Compliance" },
  { id: "a7", icon: "📲", text: "Document checklist sent to 6 clients for May filing", timeAgo: "2h ago", module: "Documents" },
  { id: "a8", icon: "📊", text: "Quarterly P&L generated for Patel Textiles (Q4 FY25-26)", timeAgo: "3h ago", module: "Reports" },
  { id: "a9", icon: "📑", text: "Extracted 9 invoices from Trinetra Exports — totals validated", timeAgo: "4h ago", module: "Extraction" },
  { id: "a10", icon: "🔗", text: "Payment link sent to Verma Constructions (₹1,05,000)", timeAgo: "5h ago", module: "Fees" },
  { id: "a11", icon: "✅", text: "GSTR-1 filed for Zenith Software LLP (Apr 2026)", timeAgo: "6h ago", module: "Compliance" },
  { id: "a12", icon: "📥", text: "Auto-filed 'Purchase Bills - May' for Nirvana Interiors", timeAgo: "7h ago", module: "Documents" },
  { id: "a13", icon: "🪪", text: "KYC auto-validated (PAN + GSTIN) for new prospect Anmol Spices", timeAgo: "9h ago", module: "Onboarding" },
  { id: "a14", icon: "🔔", text: "Reminder sent to Gokul Dairy for overdue TDS 26Q", timeAgo: "11h ago", module: "Compliance" },
  { id: "a15", icon: "💡", text: "Advisory insight drafted: 'GST input credit ₹1.2L unclaimed'", timeAgo: "12h ago", module: "Reports" },
];

// The live, app-wide activity feed (add / subscribe) lives in
// `src/store/activity.ts`, seeded from `activityFeed` above.

// ---------------------------------------------------------------------------
// F) P&L DATA for highlighted client (Patel Textiles)
// ---------------------------------------------------------------------------

export const patelPnL: QuarterPnL[] = [
  {
    quarter: "Q1 FY25-26",
    revenue: 4200000,
    cogs: 2520000,
    expenses: [
      { category: "Salaries", amount: 520000 },
      { category: "Rent", amount: 180000 },
      { category: "Marketing", amount: 140000 },
      { category: "Utilities", amount: 96000 },
      { category: "Misc", amount: 84000 },
    ],
    netProfit: 660000,
  },
  {
    quarter: "Q2 FY25-26",
    revenue: 4680000,
    cogs: 2760000,
    expenses: [
      { category: "Salaries", amount: 540000 },
      { category: "Rent", amount: 180000 },
      { category: "Marketing", amount: 168000 },
      { category: "Utilities", amount: 102000 },
      { category: "Misc", amount: 90000 },
    ],
    netProfit: 840000,
  },
  {
    quarter: "Q3 FY25-26",
    revenue: 5120000,
    cogs: 2960000,
    expenses: [
      { category: "Salaries", amount: 560000 },
      { category: "Rent", amount: 180000 },
      { category: "Marketing", amount: 224000 },
      { category: "Utilities", amount: 110000 },
      { category: "Misc", amount: 96000 },
    ],
    netProfit: 990000,
  },
  {
    quarter: "Q4 FY25-26",
    revenue: 5540000,
    cogs: 3160000,
    expenses: [
      { category: "Salaries", amount: 580000 },
      { category: "Rent", amount: 192000 },
      { category: "Marketing", amount: 296000 },
      { category: "Utilities", amount: 118000 },
      { category: "Misc", amount: 104000 },
    ],
    netProfit: 1090000,
  },
];

/** Monthly revenue series for dashboard/report charts (this year vs last). */
export const patelMonthlyRevenue: MonthlyRevenue[] = [
  { month: "Jun", revenue: 1380000, lastYear: 1180000 },
  { month: "Jul", revenue: 1420000, lastYear: 1240000 },
  { month: "Aug", revenue: 1400000, lastYear: 1210000 },
  { month: "Sep", revenue: 1560000, lastYear: 1300000 },
  { month: "Oct", revenue: 1680000, lastYear: 1360000 },
  { month: "Nov", revenue: 1620000, lastYear: 1340000 },
  { month: "Dec", revenue: 1820000, lastYear: 1480000 },
  { month: "Jan", revenue: 1740000, lastYear: 1420000 },
  { month: "Feb", revenue: 1660000, lastYear: 1380000 },
  { month: "Mar", revenue: 2140000, lastYear: 1720000 },
  { month: "Apr", revenue: 1760000, lastYear: 1500000 },
  { month: "May", revenue: 1840000, lastYear: 1560000 },
];

// ---------------------------------------------------------------------------
// G) ONBOARDING PIPELINE (prospects becoming clients)
// ---------------------------------------------------------------------------

export type OnboardStage =
  | "Invited"
  | "KYC Collected"
  | "Docs Received"
  | "Engagement Letter Sent"
  | "Signed";

export const onboardStages: OnboardStage[] = [
  "Invited",
  "KYC Collected",
  "Docs Received",
  "Engagement Letter Sent",
  "Signed",
];

export interface Prospect {
  id: string;
  name: string;
  business: string;
  constitution: ClientType;
  avatarInitials: string;
  contactName: string;
  phone: string;
  stage: OnboardStage;
  timeInStage: string;
  invitedDate: string; // ISO
  signedDate?: string; // ISO (Signed stage)
  kyc: { pan: string; gstin: string; address: string };
  docs: string[];
  feeAnnual: number;
  scope: string[];
}

export const prospects: Prospect[] = [
  // --- Invited ---
  { id: "p1", name: "Aarav Textiles", business: "Textile Manufacturer", constitution: "Partnership", avatarInitials: "AT", contactName: "Aarav Mehta", phone: "+91 98250 71140", stage: "Invited", timeInStage: "2h", invitedDate: iso(0), kyc: { pan: "AAEFA1182K", gstin: "—", address: "Narol, Ahmedabad" }, docs: [], feeAnnual: 165000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing"] },
  { id: "p2", name: "Crystal Glassworks", business: "Glass & Hardware", constitution: "Proprietor", avatarInitials: "CG", contactName: "Nilesh Patel", phone: "+91 99090 33218", stage: "Invited", timeInStage: "5h", invitedDate: iso(0), kyc: { pan: "ABLPC9921F", gstin: "—", address: "Odhav, Ahmedabad" }, docs: [], feeAnnual: 96000, scope: ["GST Returns (GSTR-1 & 3B)", "Annual ITR Filing"] },

  // --- KYC Collected ---
  { id: "p3", name: "Anmol Spices", business: "Spice Wholesaler", constitution: "Partnership", avatarInitials: "AS", contactName: "Imran Shaikh", phone: "+91 97250 88410", stage: "KYC Collected", timeInStage: "1 day", invitedDate: iso(-2), kyc: { pan: "AAGFA4471M", gstin: "24AAGFA4471M1Z3", address: "Kalupur, Ahmedabad" }, docs: ["PAN Card"], feeAnnual: 210000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "Bookkeeping"] },
  { id: "p4", name: "Maruti Hardware", business: "Hardware Retailer", constitution: "Proprietor", avatarInitials: "MH", contactName: "Suresh Patel", phone: "+91 98795 22190", stage: "KYC Collected", timeInStage: "2 days", invitedDate: iso(-3), kyc: { pan: "ABCPM7741L", gstin: "24ABCPM7741L1Z8", address: "Naroda, Ahmedabad" }, docs: ["PAN Card", "Aadhaar"], feeAnnual: 84000, scope: ["GST Returns (GSTR-1 & 3B)", "Annual ITR Filing"] },
  { id: "p5", name: "Sunrise Traders", business: "FMCG Distributor", constitution: "Partnership", avatarInitials: "ST", contactName: "Hardik Joshi", phone: "+91 99245 66781", stage: "KYC Collected", timeInStage: "1 day", invitedDate: iso(-2), kyc: { pan: "AALFS2218H", gstin: "24AALFS2218H1Z1", address: "Vatva, Ahmedabad" }, docs: ["PAN Card"], feeAnnual: 180000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing"] },

  // --- Docs Received ---
  { id: "p6", name: "Pixel Studios LLP", business: "Design Agency", constitution: "LLP", avatarInitials: "PS", contactName: "Riya Shah", phone: "+91 90160 44012", stage: "Docs Received", timeInStage: "1 day", invitedDate: iso(-4), kyc: { pan: "AAGFP6612R", gstin: "24AAGFP6612R1Z5", address: "Satellite, Ahmedabad" }, docs: ["PAN Card", "LLP Agreement", "Bank Proof", "Board Resolution"], feeAnnual: 300000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "ROC / Annual Filings"] },
  { id: "p7", name: "Greenfield Organics", business: "Organic Foods", constitution: "Pvt Ltd", avatarInitials: "GO", contactName: "Dr. Kavita Rao", phone: "+91 98240 90021", stage: "Docs Received", timeInStage: "3 days", invitedDate: iso(-5), kyc: { pan: "AADCG3390J", gstin: "24AADCG3390J1Z7", address: "Gota, Ahmedabad" }, docs: ["PAN Card", "Certificate of Incorporation", "Bank Proof", "MOA & AOA"], feeAnnual: 360000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "ROC / Annual Filings", "Advisory & Tax Planning"] },

  // --- Engagement Letter Sent ---
  { id: "p8", name: "Urban Threads", business: "Apparel Brand", constitution: "Proprietor", avatarInitials: "UT", contactName: "Sneha Desai", phone: "+91 97240 11892", stage: "Engagement Letter Sent", timeInStage: "6h", invitedDate: iso(-6), kyc: { pan: "ABXPU5567C", gstin: "24ABXPU5567C1Z4", address: "Bodakdev, Ahmedabad" }, docs: ["PAN Card", "Aadhaar", "Bank Proof", "Rent Agreement"], feeAnnual: 132000, scope: ["GST Returns (GSTR-1 & 3B)", "Annual ITR Filing", "Bookkeeping"] },
  { id: "p9", name: "Lotus Diagnostics", business: "Pathology Lab", constitution: "LLP", avatarInitials: "LD", contactName: "Dr. Mehul Shah", phone: "+91 99780 55410", stage: "Engagement Letter Sent", timeInStage: "1 day", invitedDate: iso(-7), kyc: { pan: "AAHFL8823P", gstin: "24AAHFL8823P1Z2", address: "Maninagar, Ahmedabad" }, docs: ["PAN Card", "LLP Agreement", "Bank Proof", "Lab License"], feeAnnual: 240000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "ROC / Annual Filings"] },

  // --- Signed (Active) ---
  { id: "p10", name: "Saffron Restaurant", business: "Restaurant Chain", constitution: "Pvt Ltd", avatarInitials: "SR", contactName: "Faiz Khan", phone: "+91 98985 70021", stage: "Signed", timeInStage: "—", invitedDate: iso(-9), signedDate: iso(-1), kyc: { pan: "AADCS6612K", gstin: "24AADCS6612K1Z9", address: "Prahlad Nagar, Ahmedabad" }, docs: ["PAN Card", "Certificate of Incorporation", "Bank Proof", "FSSAI License", "MOA & AOA"], feeAnnual: 420000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "ROC / Annual Filings", "Advisory & Tax Planning"] },
  { id: "p11", name: "Nova Pharma", business: "Pharma Distributor", constitution: "Pvt Ltd", avatarInitials: "NP", contactName: "Ankit Verma", phone: "+91 90990 12233", stage: "Signed", timeInStage: "—", invitedDate: iso(-10), signedDate: iso(-2), kyc: { pan: "AADCN1190H", gstin: "24AADCN1190H1Z6", address: "Sola, Ahmedabad" }, docs: ["PAN Card", "Certificate of Incorporation", "Bank Proof", "Drug License", "MOA & AOA"], feeAnnual: 480000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "ROC / Annual Filings", "Advisory & Tax Planning"] },
  { id: "p12", name: "Devansh Builders", business: "Real Estate", constitution: "Partnership", avatarInitials: "DB", contactName: "Devansh Patel", phone: "+91 98250 99120", stage: "Signed", timeInStage: "—", invitedDate: iso(-8), signedDate: iso(0), kyc: { pan: "AAFFD3328L", gstin: "24AAFFD3328L1Z0", address: "South Bopal, Ahmedabad" }, docs: ["PAN Card", "Partnership Deed", "Bank Proof", "RERA Certificate"], feeAnnual: 390000, scope: ["GST Returns (GSTR-1 & 3B)", "TDS Compliance", "Annual ITR Filing", "Advisory & Tax Planning"] },
];

export function prospectsByStage(stage: OnboardStage): Prospect[] {
  return prospects.filter((p) => p.stage === stage);
}

// ---------------------------------------------------------------------------
// Helper selectors
// ---------------------------------------------------------------------------

export function getClientById(id: string): Client | undefined {
  return clients.find((c) => c.id === id);
}

/** Short client display name fallback. */
export function clientName(id: string): string {
  return getClientById(id)?.name ?? "Unknown client";
}

export function tasksByStatus(status: ComplianceStatus): ComplianceTask[] {
  return complianceTasks.filter((t) => t.status === status);
}

export function tasksForClient(clientId: string): ComplianceTask[] {
  return complianceTasks.filter((t) => t.clientId === clientId);
}

/** Not-yet-filed tasks due within `days` from TODAY, soonest first. */
export function upcomingDeadlines(days = 7): ComplianceTask[] {
  return complianceTasks
    .filter((t) => t.status !== "Filed")
    .filter((t) => {
      const d = daysUntil(t.dueDate);
      return d >= 0 && d <= days;
    })
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));
}

/** Everything not filed and past due. */
export function overdueTasks(): ComplianceTask[] {
  return complianceTasks
    .filter((t) => t.status === "Overdue" || (t.status !== "Filed" && daysUntil(t.dueDate) < 0))
    .sort((a, b) => daysUntil(a.dueDate) - daysUntil(b.dueDate));
}

export function docsForClient(clientId: string): DocItem[] {
  return documents.filter((d) => d.clientId === clientId);
}

export function invoicesForClient(clientId: string): Invoice[] {
  return invoices.filter((i) => i.clientId === clientId);
}

export function unpaidInvoices(): Invoice[] {
  return invoices.filter((i) => i.status !== "Paid");
}

/** Soonest not-yet-filed task for a client (for the "Next Deadline" column). */
export function nextDeadlineForClient(clientId: string): ComplianceTask | undefined {
  return tasksForClient(clientId)
    .filter((t) => t.status !== "Filed")
    .sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate))[0];
}

/** Worst-case fee status across a client's invoices. */
export function feeStatusForClient(clientId: string): InvoiceStatus {
  const list = invoicesForClient(clientId);
  if (list.some((i) => i.status === "Overdue")) return "Overdue";
  if (list.some((i) => i.status === "Unpaid")) return "Unpaid";
  return "Paid";
}

/** Top-line numbers used across the dashboard + KPI cards. */
export const totals = {
  clientCount: clients.length,
  deadlinesThisWeek: complianceTasks.filter((t) => {
    if (t.status === "Filed") return false;
    const d = daysUntil(t.dueDate);
    return d >= 0 && d <= 7;
  }).length,
  docsPending: documents.filter((d) => d.status === "Pending").length,
  docsAutoFiled: documents.filter((d) => d.status === "Auto-filed").length,
  feesOutstanding: invoices
    .filter((i) => i.status !== "Paid")
    .reduce((sum, i) => sum + i.amount, 0),
  feesBilled: invoices.reduce((sum, i) => sum + i.amount, 0),
  feesCollected: invoices
    .filter((i) => i.status === "Paid")
    .reduce((sum, i) => sum + i.amount, 0),
  overdueCount: complianceTasks.filter((t) => t.status === "Overdue").length,
  filedThisMonth: complianceTasks.filter((t) => t.status === "Filed").length,
};

/** Filing progress for "This Month's Filing Progress" card. */
export const filingProgress = {
  total: complianceTasks.length,
  filed: tasksByStatus("Filed").length,
  inProgress: tasksByStatus("In Progress").length,
  pendingDocs: tasksByStatus("Pending Docs").length,
  overdue: tasksByStatus("Overdue").length,
  upcoming: tasksByStatus("Upcoming").length,
};
