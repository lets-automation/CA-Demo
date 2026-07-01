import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppShell } from "@/components/layout/AppShell";

// Route-level code splitting — keeps the initial bundle small; heavy deps
// (Recharts, etc.) load only when their page is opened.
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Assistant = lazy(() => import("@/pages/Assistant"));
const Clients = lazy(() => import("@/pages/Clients"));
const ClientDetail = lazy(() => import("@/pages/ClientDetail"));
const Compliance = lazy(() => import("@/pages/Compliance"));
const Reconciliation = lazy(() => import("@/pages/Reconciliation"));
const Notices = lazy(() => import("@/pages/Notices"));
const Documents = lazy(() => import("@/pages/Documents"));
const Extraction = lazy(() => import("@/pages/Extraction"));
const Fees = lazy(() => import("@/pages/Fees"));
const Onboarding = lazy(() => import("@/pages/Onboarding"));
const Reports = lazy(() => import("@/pages/Reports"));
const Portal = lazy(() => import("@/pages/Portal"));
const NotFound = lazy(() => import("@/pages/NotFound"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Firm-side app (shares the sidebar + top bar shell) */}
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/clients/:id" element={<ClientDetail />} />
              <Route path="/compliance" element={<Compliance />} />
              <Route path="/reconciliation" element={<Reconciliation />} />
              <Route path="/notices" element={<Notices />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/extraction" element={<Extraction />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/reports" element={<Reports />} />
              {/* 404 inside the shell */}
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Client-facing portal gets its own lighter skin (no firm sidebar) */}
            <Route path="/portal" element={<Portal />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid #ECEAE4",
            background: "#FFFFFF",
            color: "#0B1221",
            boxShadow: "0 8px 24px rgba(11,18,33,.08)",
          },
        }}
      />
    </BrowserRouter>
  );
}
