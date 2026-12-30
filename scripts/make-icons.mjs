// Renders the home-screen icons in public/app/ from the drawings in scripts/icon/.
// The browser tab has its own flat drawing, src/app/icon.svg, because fur blurs that small.
// Phones keep an old icon for a long time, so give the files a new name when the drawing changes.
// Run after changing a drawing: node scripts/make-icons.mjs
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const file = (path) => fileURLToPath(new URL(path, import.meta.url));

for (const [drawing, name, size] of [
  ["icon", "cowhide-180.png", 180],
  ["icon", "cowhide-192.png", 192],
  ["icon", "cowhide-512.png", 512],
  // Launchers may crop this one to a circle, so its letter is smaller.
  ["icon-maskable", "cowhide-maskable-512.png", 512],
]) {
  await sharp(file(`./icon/${drawing}.webp`))
    .resize(size, size)
    .png()
    .toFile(file(`../public/app/${name}`));
}
