import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outDir = join(projectRoot, "out");
const publicDir = join(projectRoot, "public", "images", "landing");
const outputDir = join(outDir, "images", "landing");
const basePath = "/mohammed-portfolio";
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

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

async function serveStaticExport() {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", "http://localhost");
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === basePath) {
        pathname = "/";
      } else if (pathname.startsWith(`${basePath}/`)) {
        pathname = pathname.slice(basePath.length);
      }

      const filePath = resolve(outDir, `.${pathname}`);
      if (filePath !== outDir && !filePath.startsWith(`${outDir}${sep}`)) {
        response.writeHead(403).end("Forbidden");
        return;
      }

      const details = await stat(filePath);
      const resolvedPath = details.isDirectory()
        ? join(filePath, "index.html")
        : filePath;
      response.writeHead(200, {
        "Cache-Control": "no-store",
        "Content-Type": mimeTypes[extname(resolvedPath)] ?? "application/octet-stream",
      });
      createReadStream(resolvedPath).pipe(response);
    } catch {
      response.writeHead(404).end("Not found");
    }
  });

  await new Promise((resolveListen, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolveListen);
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not start the static export server.");
  }

  return {
    origin: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolveClose, reject) => {
      server.close((error) => (error ? reject(error) : resolveClose()));
    }),
  };
}

async function capture(browser, origin, capture) {
  const context = await browser.newContext({
    viewport: capture.viewport,
    deviceScaleFactor: 1,
    isMobile: capture.isMobile ?? false,
    hasTouch: capture.isMobile ?? false,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const routeUrl = `${origin}${basePath}${capture.route}`;
  const response = await page.goto(routeUrl, { waitUntil: "networkidle" });

  if (!response || response.status() >= 400) {
    throw new Error(`Could not load ${routeUrl} (status ${response?.status() ?? "unknown"}).`);
  }

  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(2000);

  if (capture.side === "b") {
    const name = await page.locator("#hero-title").innerText();
    const role = await page.locator(".vb-open-role").innerText();
    if (!name.includes("Mohammed") || !role.includes("Software engineer building AI products") || !role.includes("Open to work")) {
      throw new Error("Version B opening is missing the current name, role, or Open to work status.");
    }
  }

  await page.addStyleTag({
    content: `
      nextjs-portal { display: none !important; }
      html { scroll-behavior: auto !important; }
      *, *::before, *::after { animation: none !important; transition: none !important; }
      .vb [data-rise], .vb .vb-reveal { opacity: 1 !important; transform: none !important; }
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
  try {
    await stat(join(outDir, "index.html"));
  } catch {
    throw new Error("The static export is missing. Run `npm run build` before capturing previews.");
  }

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
