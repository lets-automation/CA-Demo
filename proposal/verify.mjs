import { chromium } from "playwright-core";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const htmlPath = resolve(here, "munim-proposal.html");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } }); // A4 @96dpi
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const pages = page.locator(".page");
const n = await pages.count();
const A4 = 1123;
for (let i = 0; i < n; i++) {
  const box = await pages.nth(i).boundingBox();
  const overflow = box.height > A4 + 8 ? `  ⚠ OVERFLOW by ${Math.round(box.height - A4)}px` : "  ok";
  console.log(`page ${i + 1}: ${Math.round(box.height)}px${overflow}`);
  await pages.nth(i).screenshot({ path: resolve(here, `page-${i + 1}.png`) });
}
await browser.close();
