// Writes the small pages that stay at the site's first address, on GitHub Pages.
// Each one sends its visitor to the same page here. Usage: node scripts/make-old-address.mjs <folder>
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const out = process.argv[2];
if (!out) {
  console.error("Usage: node scripts/make-old-address.mjs <folder>");
  process.exit(1);
}

const home = "https://mobinshamlan.vercel.app/";
const oldBase = "/mohammed-portfolio/";
const projects = ["naqah", "gthrz", "amanah", "kashta", "tammeni", "nasser"];

// "cv.pdf" is a folder with a page in it: GitHub Pages can't forward a file.
const paths = [
  "",
  "projects/gthrz/",
  "experiment/",
  "version-a/",
  "version-b/",
  ...projects.map((id) => `version-b/projects/${id}/`),
  "cv.pdf/",
];

const page = (to) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Mohammed Bin Shamlan has moved</title>
    <link rel="canonical" href="${to}" />
    <script>
      // Keeps the rest of the link, so /#naqah still opens that project.
      const path = location.pathname.replace(/^${oldBase.replaceAll("/", "\\/")}?/, "").replace(/\\.pdf\\/$/, ".pdf");
      location.replace("${home}" + path + location.search + location.hash);
    </script>
    <meta http-equiv="refresh" content="0; url=${to}" />
  </head>
  <body>
    <p>This site moved to <a href="${to}">${to.replace("https://", "")}</a>.</p>
  </body>
</html>
`;

// Replaces the offline helper on phones that saved the old site, then removes itself.
const worker = `self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("portfolio-")).map((key) => caches.delete(key))))
      .then(() => self.registration.unregister()),
  );
});
`;

for (const path of paths) {
  await mkdir(join(out, path), { recursive: true });
  await writeFile(join(out, path, "index.html"), page(home + path.replace(/\.pdf\/$/, ".pdf")));
}
// Any other old link: the script works out the same page here.
await writeFile(join(out, "404.html"), page(home));
await writeFile(join(out, "sw.js"), worker);
