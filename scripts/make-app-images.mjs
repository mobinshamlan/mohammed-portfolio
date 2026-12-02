// Renders the home-screen icons and the link-preview card in public/app/.
// Run after changing icon.svg or the card: node scripts/make-app-images.mjs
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

// Share card for link previews (WhatsApp, LinkedIn, X): the graduation
// portrait on the right, name and role on the left, the red thread below.
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a2848"/>
      <stop offset="1" stop-color="#0a0f1d"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <path d="M0 630V520C260 510 520 470 720 430Q740 425 756 432C860 480 1030 500 1200 504V630Z" fill="#101a2f"/>
  <path d="M0 520C260 510 520 470 720 430Q740 425 756 432C860 480 1030 500 1200 504" fill="none" stroke="#e0574e" stroke-width="6"/>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#f2ecdf">
    <text x="72" y="210" font-size="72" font-weight="700">Mohammed</text>
    <text x="72" y="292" font-size="72" font-weight="700">Bin Shamlan</text>
    <text x="72" y="360" font-size="32" fill="#aeb8cc">Software engineer building AI products · Riyadh</text>
    <text x="72" y="410" font-size="26" fill="#86a9f5">Naqah · Gthrz · Amanah · Kashta · Seet · Tammeni</text>
  </g>
</svg>`;
const portrait = await sharp(new URL("../images/graduation/hero-cutout.webp", dir).pathname)
  .resize({ height: 600 })
  .toBuffer();
const { width: portraitWidth } = await sharp(portrait).metadata();
await sharp(Buffer.from(card))
  .composite([{ input: portrait, left: 1200 - portraitWidth - 60, top: 30 }])
  .png()
  .toFile(new URL("share-card.png", dir).pathname);
