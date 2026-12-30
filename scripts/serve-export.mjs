// Serves the built site in out/ under its real base path, for scripts that photograph it.
import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const outDir = resolve(fileURLToPath(new URL("../out", import.meta.url)));
export const basePath = "/mohammed-portfolio";
const mimeTypes = {
  ".avif": "image/avif",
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

export async function serveStaticExport() {
  try {
    await stat(join(outDir, "index.html"));
  } catch {
    throw new Error("The static export is missing. Run `npm run build` first.");
  }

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
