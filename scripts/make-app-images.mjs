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

// Share card for link previews (WhatsApp, LinkedIn, X): the name and role in
// the night sky, with the moon and the six dunes of the opening below.
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#131537"/>
  <rect y="290" width="1200" height="110" fill="#171a40"/>
  <rect y="400" width="1200" height="230" fill="#1c2049"/>
  <g fill="#ece7d8">
    <circle cx="96" cy="52" r="2"/><circle cx="420" cy="40" r="1.6"/><circle cx="690" cy="64" r="2"/>
    <circle cx="884" cy="210" r="1.8"/><circle cx="1120" cy="60" r="2"/><circle cx="820" cy="330" r="1.6"/>
    <circle cx="640" cy="372" r="1.6"/><circle cx="1010" cy="380" r="1.6"/>
    <path transform="translate(1004 150) rotate(-38) scale(1.5) translate(-28 -26)" d="M28 4 A22 22 0 0 0 28 48 A24 24 0 0 1 28 4Z"/>
  </g>
  <g transform="translate(0 400) scale(0.8333 0.55)">
    <path fill="#2e3467" d="M-20,97 L0,96 C300,92 700,70 1000,52 C1030,74 1060,86 1110,90 C1250,96 1350,84 1440,78 L1460,77 V480 H-20Z"/>
    <path fill="#292e5d" d="M-20,151 L0,150 C250,140 560,112 800,92 C835,120 870,134 930,138 C1100,146 1300,120 1440,112 L1460,111 V480 H-20Z"/>
    <path fill="#242953" d="M-20,197 L0,196 C400,190 850,160 1180,128 C1210,158 1240,172 1290,176 C1350,180 1400,172 1440,168 L1460,167 V480 H-20Z"/>
    <path fill="#1f2349" d="M-20,253 L0,252 C200,244 430,218 620,196 C660,228 700,244 770,250 C1000,262 1250,244 1440,228 L1460,227 V480 H-20Z"/>
    <path fill="#1a1d40" d="M-20,301 L0,300 C300,296 700,268 980,236 C1015,270 1050,288 1110,294 C1250,304 1370,290 1440,282 L1460,281 V480 H-20Z"/>
    <path fill="#151837" d="M-20,341 L0,340 C120,334 300,308 430,290 C470,326 520,346 600,352 C900,368 1200,350 1440,332 L1460,331 V480 H-20Z"/>
  </g>
  <g font-family="Helvetica Neue, Helvetica, Arial, sans-serif" fill="#ece7d8">
    <text x="72" y="176" font-size="84" font-weight="700">Mohammed Bin Shamlan</text>
    <text x="72" y="244" font-size="34">Software engineer building AI products · Riyadh</text>
    <text x="72" y="298" font-size="26" fill="#9fd3e6">Naqah · Gthrz · Amanah · Kashta · Tammeni · Nasser</text>
  </g>
</svg>`;
await sharp(Buffer.from(card)).png().toFile(new URL("share-card.png", dir).pathname);
