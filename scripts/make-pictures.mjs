// Turns a private folder of full-size originals into the small AVIF and WebP
// copies in public/pictures/, and writes their sizes to src/lib/pictures.json.
// Camera and place data never reach the copies.
// Run after adding or changing a picture: node scripts/make-pictures.mjs <folder>
import { existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const from = process.argv[2];
if (!from || !existsSync(from)) {
  console.error("Usage: node scripts/make-pictures.mjs <folder of originals>");
  process.exit(1);
}

const root = fileURLToPath(new URL("..", import.meta.url));
const out = join(root, "public", "pictures");
const certs = join(root, "public", "images", "certificates");
const projects = ["naqah", "gthrz", "amanah", "kashta", "tammeni", "nasser"];

const picture = [640, 960];
/** [name on the site, original, widths to make] */
const list = [
  ["childhood", "me/childhood.jpg", picture],
  ["canal", "me/canal.jpg", picture],
  ["graduation", "me/graduation.jpg", picture],
  ["bridge", "me/paris.jpg", picture],
  ["night", "me/night.jpg", picture],
  ["lights", "me/lights.jpg", picture],
  ...projects.map((id) => [`look-${id}`, `look-${id}.jpg`, picture]),
  ...projects.flatMap((id) => [1, 2, 3].map((n) => [`turn-${id}-${n}`, `turn-${id}-${n}.jpg`, [640]])),
  ...["naqah", "kashta", "gthrz", "nasser"].map((id) => [`close-${id}`, `close-${id}.jpg`, picture]),
  ["phonebox", "phonebox.jpg", [640]],
  ...["coffee", "dinner", "birthday", "graduation", "party"].flatMap((n) => [n, `${n}-open`]).map((n) => [`najdi-${n}`, `najdi-${n}.png`, [480, 900]]),
  ["shemagh", "cloth-shemagh.jpg", [480]],
  ["door", "room-london.jpg", [1200, 1800]],
  ...[0, 1, 2, 3, 4, 5, 6].map((n) => [`books-${n}`, `books-${n}.webp`, [900, 1400]]),
  ["suitcases", "cut-cases.png", [640, 1064]],
  ["coat-stand", "cut-stand.png", [420]],
  ["stool", "cut-pile.webp", [338]],
  ...["shemagh", "najdi", "rock", "foil", "mirror", "wave", "books", "beads"].map((n) => [`frame-${n}`, `frame-${n}.png`, [480, 900]]),
  ["degree", join(root, "public/images/education/degree-certificate.jpg"), [480, 860, 1131]],
  ["tuwaiq-ai-bootcamp", join(certs, "tuwaiq-ai-bootcamp.jpg"), [480, 960, 1800]],
  ["kings-general-english", join(certs, "kings-general-english.jpg"), [480, 960, 1395]],
  ["satr-ux-ui", join(certs, "satr-ux-ui.jpg"), [480, 960, 1800]],
  ["accenture-developer-technology", join(certs, "accenture-developer-technology.jpg"), [480, 960, 1800]],
  ["moreton-bay-web-development", join(certs, "moreton-bay-web-development.jpg"), [480, 960, 1800]],
  ["qmul-information-literacy", join(certs, "qmul-information-literacy.jpg"), [480, 1400]],
  ["london-saudi-club-45-eid", join(certs, "london-saudi-club-45-eid.jpg"), [480, 1206]],
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const sizes = {};
for (const [name, file, widths] of list) {
  const source = sharp(file.startsWith("/") ? file : join(from, file));
  const { width, height } = await source.metadata();
  const made = [...new Set(widths.map((w) => Math.min(w, width)))];
  for (const w of made) {
    const small = source.clone().resize({ width: w });
    await small.clone().avif({ quality: 52, effort: 6 }).toFile(join(out, `${name}-${w}.avif`));
    await small.clone().webp({ quality: 74, effort: 6 }).toFile(join(out, `${name}-${w}.webp`));
  }
  sizes[name] = { width, height, widths: made };
}
const rows = Object.entries(sizes).map(([name, size]) => `  "${name}": ${JSON.stringify(size)}`);
await writeFile(join(root, "src/lib/pictures.json"), `{\n${rows.join(",\n")}\n}\n`);
console.log(`${rows.length} pictures`);
