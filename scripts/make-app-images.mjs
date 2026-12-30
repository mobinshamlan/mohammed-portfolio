// Renders the home-screen icons and the link-preview card in public/app/.
// Run after changing icon.svg or the opening: npm run build && node scripts/make-app-images.mjs
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { basePath, serveStaticExport } from "./serve-export.mjs";

const file = (name) => fileURLToPath(new URL(`../public/app/${name}`, import.meta.url));

for (const [name, size] of [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
]) {
  await sharp(file("icon.svg"), { density: 384 }).resize(size, size).png().toFile(file(name));
}

// Maskable: launchers may crop to a circle, so the letter shrinks into the
// middle and the colour runs to the edges.
const icon = await readFile(file("icon.svg"), "utf8");
const maskable = icon.replace(/<path[^>]*\/>/, (letter) => `<g transform="translate(97 97) scale(0.62)">${letter}</g>`);
await sharp(Buffer.from(maskable), { density: 384 }).resize(512, 512).png().toFile(file("icon-maskable-512.png"));

// The card for shared links is the opening itself, stopped on one picture.
const CAPTION = "software engineer,";
const server = await serveStaticExport();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.goto(`${server.origin}${basePath}/`, { waitUntil: "networkidle" });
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

  // The Gthrz page has its own card: its name on its colour.
  await page.goto(`${server.origin}${basePath}/projects/gthrz/`, { waitUntil: "networkidle" });
  await page.locator(".gz-head .ms-word:not([data-waiting])").waitFor();
  await page.addStyleTag({
    content:
      ".ms-bar { display: none; } .gz-head { height: 630px; padding: 48px 56px; } .gz-head p:not(.gz-say) { display: none; } .gz-head > div:last-child { grid-template-columns: 1fr; } .gz-head .gz-say { font-size: 82px; }",
  });
  await page.setViewportSize({ width: 1200, height: 631 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: file("share-card-gthrz.png"), clip: { x: 0, y: 0, width: 1200, height: 630 } });
} finally {
  await browser.close();
  await server.close();
}
