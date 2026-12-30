// Photographs both versions for /experiment/. Run it after the build when either one changes, and commit the pictures.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { outDir, serveStaticExport } from "./serve-export.mjs";

const publicDir = fileURLToPath(new URL("../public/images/landing", import.meta.url));
const outputDir = join(outDir, "images", "landing");

const captures = [
  {
    side: "a",
    route: "/version-a/",
    viewport: { width: 1440, height: 900 },
    outputWidth: 800,
    filename: "a-desktop.webp",
  },
  {
    side: "a",
    route: "/version-a/",
    viewport: { width: 390, height: 844 },
    outputWidth: 300,
    isMobile: true,
    filename: "a-mobile.webp",
  },
  {
    side: "b",
    route: "/",
    viewport: { width: 1440, height: 900 },
    outputWidth: 800,
    filename: "b-desktop.webp",
  },
  {
    side: "b",
    route: "/",
    viewport: { width: 390, height: 844 },
    outputWidth: 300,
    isMobile: true,
    filename: "b-mobile.webp",
  },
];

async function capture(browser, origin, capture) {
  const context = await browser.newContext({
    viewport: capture.viewport,
    deviceScaleFactor: 1,
    isMobile: capture.isMobile ?? false,
    hasTouch: capture.isMobile ?? false,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const routeUrl = `${origin}${capture.route}`;
  const response = await page.goto(routeUrl, { waitUntil: "networkidle" });

  if (!response || response.status() >= 400) {
    throw new Error(`Could not load ${routeUrl} (status ${response?.status() ?? "unknown"}).`);
  }

  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(2000);

  if (capture.side === "b") {
    // With less motion asked for, the opening stands still on one picture. Wait for the giant name to be cut.
    await page.locator(".ms-cover:not([data-quiet])").waitFor({ timeout: 15000 });
    // Scroll through once, so every picture further down has loaded.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 120));
      }
    });
    await page.waitForLoadState("networkidle");
  }

  await page.addStyleTag({
    content: `
      nextjs-portal { display: none !important; }
      html { scroll-behavior: auto !important; }
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .ms-bar { position: static !important; }
    `,
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => new Promise((resolveFrame) => requestAnimationFrame(resolveFrame)));

  const screenshot = await page.screenshot({ fullPage: true, type: "png" });
  const image = await sharp(screenshot)
    .resize({ width: capture.outputWidth, withoutEnlargement: true })
    .webp({ quality: 80, effort: 5 })
    .toBuffer();
  const metadata = await sharp(image).metadata();
  const publicPath = join(publicDir, capture.filename);
  const exportPath = join(outputDir, capture.filename);

  await mkdir(publicDir, { recursive: true });
  await mkdir(outputDir, { recursive: true });
  await Promise.all([writeFile(publicPath, image), writeFile(exportPath, image)]);
  await context.close();

  console.log(`${capture.filename}: ${metadata.width}×${metadata.height} (${Math.round(image.length / 1024)} KB)`);
}

async function main() {
  const server = await serveStaticExport();
  let browser;

  try {
    browser = await chromium.launch({ headless: true });
    for (const captureConfig of captures) {
      await capture(browser, server.origin, captureConfig);
    }
  } finally {
    await browser?.close();
    await server.close();
  }
}

await main();
