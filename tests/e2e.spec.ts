import { test, expect, type Page } from "@playwright/test";

/**
 * Console noise we deliberately ignore: React 18.3 logs Recharts' use of
 * defaultProps via console.error, and dev tooling logs informational notices.
 */
const IGNORE = [
  "defaultProps",
  "React DevTools",
  "Future Flag",
  "[vite]",
  "Download the React",
];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const text = m.text();
    if (IGNORE.some((i) => text.includes(i))) return;
    errors.push(`console.error: ${text}`);
  });
  return errors;
}

const routes: { path: string; text: RegExp }[] = [
  { path: "/", text: /Good morning/ },
  { path: "/assistant", text: /practice copilot|AI Assistant/ },
  { path: "/clients", text: /active clients/ },
  { path: "/compliance", text: /Compliance Calendar/ },
  { path: "/reconciliation", text: /GST Reconciliation/ },
  { path: "/notices", text: /Notices & Litigation/ },
  { path: "/documents", text: /auto-collected/ },
  { path: "/extraction", text: /AI Invoice Extraction/ },
  { path: "/fees", text: /Fees & Payments/ },
  { path: "/onboarding", text: /Client Onboarding/ },
  { path: "/reports", text: /Reports & Advisory/ },
  { path: "/portal", text: /Your Filing Status/ },
];

test.describe("smoke — every route renders without runtime errors", () => {
  for (const r of routes) {
    test(`renders ${r.path}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(r.path);
      await expect(page.getByText(r.text).first()).toBeVisible();
      // allow late async errors to surface
      await page.waitForTimeout(300);
      expect(errors, errors.join("\n")).toEqual([]);
    });
  }
});

test("404 — unknown route shows NotFound", async ({ page }) => {
  await page.goto("/this-does-not-exist");
  await expect(page.getByText(/Page not found/)).toBeVisible();
});

test("AI Assistant answers a question from live data", async ({ page }) => {
  await page.goto("/assistant");
  await page.getByRole("button", { name: "Who has overdue filings?" }).click();
  await expect(page.getByText(/filings are currently overdue/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Open Compliance Calendar/ })).toBeVisible();
});

test("GST Reconciliation runs and shows ITC at risk", async ({ page }) => {
  await page.goto("/reconciliation");
  await page.getByRole("button", { name: /Run 2B reconciliation/ }).click();
  await expect(page.getByText(/ITC at risk this month/)).toBeVisible();
  await expect(page.getByText("ITC at Risk", { exact: true })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Mismatch/ })).toBeVisible();
});

test("Invoice Extraction simulates and feeds the live activity bell", async ({ page }) => {
  await page.goto("/extraction");
  await page.getByRole("button", { name: /Try with sample bills/ }).click();
  await expect(page.getByText(/bills processed in 4.2 seconds/)).toBeVisible({ timeout: 15_000 });
  // the live feed should now contain the extraction event, visible from the top-bar bell
  await page.getByRole("button", { name: "AI activity" }).click();
  await expect(page.getByText(/Extracted 3 bills/)).toBeVisible();
});

test("Notices — AI reader opens with summary + draft", async ({ page }) => {
  await page.goto("/notices");
  await page.getByRole("row", { name: /Krishna Traders/ }).getByRole("button", { name: "Open" }).click();
  await expect(page.getByText(/What it says/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: /File response on portal/ })).toBeVisible();
});

test("Clients — search filters and row opens detail", async ({ page }) => {
  await page.goto("/clients");
  await page.getByPlaceholder("Search clients…").fill("Patel");
  await page.getByRole("row", { name: /Patel Textiles/ }).click();
  await expect(page).toHaveURL(/\/clients\/c1/);
  await expect(page.getByRole("button", { name: /Open in WhatsApp Bot/ })).toBeVisible();
});

test("Fees — tabs filter and invoice drawer opens", async ({ page }) => {
  await page.goto("/fees");
  await page.getByRole("tab", { name: "Overdue" }).click();
  await page.getByRole("row").nth(1).click();
  await expect(page.getByText(/Automated reminder schedule/)).toBeVisible();
});

test("responsive — hamburger drawer works on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const burger = page.getByRole("button", { name: "Open menu" });
  await expect(burger).toBeVisible();
  await burger.click();
  await page.getByRole("link", { name: "Reports & P&L" }).click();
  await expect(page).toHaveURL(/\/reports/);
});

test("desktop — hamburger is hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
});
