// Renders the link-preview cards in public/app/.
// Run after changing the opening: npm run build && node scripts/make-app-images.mjs
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serveStaticExport } from "./serve-export.mjs";

const file = (name) => fileURLToPath(new URL(`../public/app/${name}`, import.meta.url));

// The card for shared links is the opening itself, stopped on one picture.
const CAPTION = "software engineer,";
const server = await serveStaticExport();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(`${server.origin}/`, { waitUntil: "networkidle" });
  await page.locator(".ms-cover:not([data-quiet])").waitFor();
  for (let i = 0; !(await page.locator(".ms-cap").innerText()).includes(CAPTION); i++) {
    if (i > 60) throw new Error(`The opening never stopped on "${CAPTION}".`);
    await page.locator(".ms-pic").click();
  }
  await page.addStyleTag({ content: ".ms-go { visibility: hidden; }" });
  // Moves the focus ring off the picture, and lets its colour settle.
  await page.locator(".ms-pic").blur();
  await page.waitForTimeout(700);
  await page.screenshot({ path: file("share-card.png") });

  // The Gthrz page has its own card: the app on an iPhone over its name.
  await page.goto(`${server.origin}/projects/gthrz/`, { waitUntil: "networkidle" });
  await page.locator(".gz-word:not([data-waiting])").waitFor();
  await page.addStyleTag({ content: ".gz-bar, .gz-step { visibility: hidden; } .gz-cap { font-size: 24px; }" });
  await page.waitForTimeout(300);
  await page.screenshot({ path: file("share-card-gthrz.png") });
} finally {
  await browser.close();
  await server.close();
}
