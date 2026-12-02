// Renders the home-screen icons in public/app/ from public/app/icon.svg.
// Run after changing the SVG: node scripts/make-app-icons.mjs
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const dir = new URL("../public/app/", import.meta.url);
const svg = new URL("icon.svg", dir);

const sizes = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["apple-touch-icon.png", 180],
];

for (const [name, size] of sizes) {
  await sharp(svg.pathname, { density: 384 }).resize(size, size).png().toFile(new URL(name, dir).pathname);
}

// Maskable: launchers may crop to a circle, so pull the letter into the
// central safe zone and let the ground and dune run to the edges.
const source = await readFile(svg, "utf8");
const maskable = source.replace(/<path d="M136[^>]*\/>/, (letter) => `<g transform="translate(256 246) scale(0.78) translate(-256 -246)">${letter}</g>`);
await sharp(Buffer.from(maskable), { density: 384 })
  .resize(512, 512)
  .png()
  .toFile(new URL("icon-maskable-512.png", dir).pathname);
