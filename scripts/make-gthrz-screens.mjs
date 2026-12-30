// Takes the iPhone pictures on the Gthrz page from the app's test version.
// The test version runs its own database inside the page. This gives it sample
// events with posters and the portfolio's own pictures as covers, and hides its test bar.
// Run: node scripts/make-gthrz-screens.mjs <address of the test version>
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";

const app = process.argv[2]?.replace(/\/$/, "");
if (!app) {
  console.error("Usage: node scripts/make-gthrz-screens.mjs <address of the test version>");
  process.exit(1);
}
const file = (path) => fileURLToPath(new URL(`../public/${path}`, import.meta.url));

/** The iPhone's screen, and the picture it sits in. */
const SCREEN = { width: 393, height: 852 };
const PICTURE = { width: 455, height: 952, scale: 2 };
const NOOR = "+966500000001";
const FAISAL = "+966500000002";
const PIZZA = "/events/10000000-0000-4000-8000-000000000001";

const cover = async (name) =>
  `data:image/jpeg;base64,${(await sharp(file(`pictures/${name}-900.webp`)).jpeg({ quality: 88 }).toBuffer()).toString("base64")}`;
const poster = async (name) =>
  `data:image/jpeg;base64,${(await readFile(new URL(`gthrz-posters/${name}.jpg`, import.meta.url))).toString("base64")}`;
const covers = {
  pizza: await poster("pizza-night"),
  football: await poster("football"),
  house: await poster("house-party"),
  games: await poster("game-night"),
  coffee: await cover("coffee"),
  disco: await cover("look-gthrz"),
};

/** Guests with a profile photo. The others keep the first letter of their name, as in the app. */
const photo = async (name) =>
  `data:image/webp;base64,${(await readFile(new URL(`gthrz-people/${name}.webp`, import.meta.url))).toString("base64")}`;
const photos = {
  "Faisal Omar": await photo("faisal"),
  "Lina Saad": await photo("lina"),
  "Omar Khalid": await photo("omar"),
  "Maha Fahad": await photo("maha"),
  "Yousef Nasser": await photo("yousef"),
};

/** Replaces the test version's own events. Written as code because it runs there, beside its `at` and people. */
const sampleEvents = `function events() {
  const place = { location: "Al Malqa, Riyadh", location_name: "Al Malqa", location_address: "Al Malqa, Riyadh", location_visibility: "now" };
  return [
    {
      title: "Pizza Night", host: NOOR, date_time: at(8, 20), event_type: "gathering", cover_url: ${JSON.stringify(covers.pizza)},
      visibility: "private", approval_required: true, invite_code: "PIZZA7", capacity: 12,
      lineup: [{ name: "Pizza", startTime: "20:30" }, { name: "Film", startTime: "21:30" }],
      location: "Villa 12, Olive Street", location_name: "Villa 12, Olive Street",
      location_visibility: "reveal", reveal_hours_before: 2,
      rsvps: [[FAISAL, "going"], [LINA, "going"], [OMAR, "going"], [MAHA, "going"], [YOUSEF, "going"], [REEM, "pending"], [HAMAD, "pending"]],
      bring: [["Garlic bread", OMAR, "open"], ["Drinks", FAISAL, "open"], ["Ice cream", null, "open"]],
    },
    { title: "Friday Football", host: TURKI, date_time: at(1, 20), event_type: "gathering", cover_url: ${JSON.stringify(covers.football)}, visibility: "public", invite_code: "GOAL11", ...place, rsvps: [[OMAR, "going"]] },
    { title: "House Party", host: LINA, date_time: at(7, 21), event_type: "party", cover_url: ${JSON.stringify(covers.house)}, visibility: "public", invite_code: "HOUSE1", ...place, rsvps: [[MAHA, "going"]] },
    { title: "Game Night", host: MAHA, date_time: at(9, 20), event_type: "gathering", cover_url: ${JSON.stringify(covers.games)}, visibility: "public", invite_code: "GAMES2", ...place, rsvps: [[YOUSEF, "going"]] },
    { title: "Coffee Majlis", host: FAISAL, date_time: at(10, 17), event_type: "gathering", cover_url: ${JSON.stringify(covers.coffee)}, visibility: "public", invite_code: "COFFEE", ...place, rsvps: [[NOOR, "going"], [TURKI, "going"]] },
    { title: "Sara Turns 25", host: SARA, date_time: at(15, 21), event_type: "birthday", cover_url: ${JSON.stringify(covers.disco)}, visibility: "public", invite_code: "SARA25", ...place, rsvps: [[NOOR, "going"], [LINA, "going"]] },
  ];
}

export async function seed`;

const browser = await chromium.launch();

/** The app on an iPhone, signed in as one of its two test people. */
async function open(phone, firstName, lastName) {
  const context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const page = await context.newPage();
  await page.route("**/test-backend/seed.js*", async (route) => {
    const response = await route.fetch();
    const code = await response.text();
    const swap = (from, to) => (text) => {
      const next = text.replace(from, () => to);
      if (next === text) throw new Error("The test version's sample data changed shape.");
      return next;
    };
    const ours = [
      swap(/function events\(\) \{[\s\S]*?\nexport async function seed/, sampleEvents),
      swap("(id, phone, full_name) SELECT id, $3, $4 FROM u", "(id, phone, full_name, avatar_url) SELECT id, $3, $4, $5 FROM u"),
      swap("[id, phone.slice(1), phone, name]", `[id, phone.slice(1), phone, name, ${JSON.stringify(photos)}[name] ?? null]`),
    ].reduce((text, change) => change(text), code);
    await route.fulfill({ response, body: ours });
  });
  await page.goto(app);
  await page.waitForFunction(() => document.querySelector("#root")?.innerText.length > 5);
  await page.evaluate(
    async ([phone, firstName, lastName]) => {
      const { start } = await import("/test-backend/server.js");
      const backend = await start();
      const body = JSON.stringify({ phone, token: "123456" });
      const session = await (await backend.fetch("https://test-backend.invalid/auth/v1/verify", { method: "POST", body })).json();
      localStorage.setItem("sb-test-backend-auth-token", JSON.stringify(session));
      localStorage.setItem("gthrz_phone", phone);
      localStorage.setItem("gthrz_onboarded", "true");
      localStorage.setItem("gthrz_profile", JSON.stringify({ firstName, lastName, phone }));
    },
    [phone, firstName, lastName],
  );
  const devtools = await context.newCDPSession(page);
  await devtools.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 54, bottom: 26 } });
  return page;
}

async function go(page, path) {
  await page.goto(`${app}${path}`);
  const bar = page.getByText("Test version", { exact: true });
  await bar.waitFor();
  await bar.evaluate((label) => (label.parentElement.style.display = "none"));
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1500);
}

/** Scrolls until `text` is `top` px from the top of the screen. */
async function scrollTo(page, text, top) {
  await page.getByText(text, { exact: true }).last().evaluate((el, top) => {
    let box = el.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    box?.scrollBy(0, el.getBoundingClientRect().top - top);
  }, top);
  await page.waitForTimeout(500);
}

const status = `<svg width="78" height="14" viewBox="0 0 78 14" fill="#fff">
  <rect y="8.5" width="3.4" height="4.5" rx="1"/><rect x="5.2" y="6" width="3.4" height="7" rx="1"/><rect x="10.4" y="3.4" width="3.4" height="9.6" rx="1"/><rect x="15.6" y="1" width="3.4" height="12" rx="1"/>
  <path d="M34 13l2.5-3a4 4 0 0 0-5 0zM29.7 7.8l1.4 1.7a4.7 4.7 0 0 1 5.8 0l1.4-1.7a7 7 0 0 0-8.6 0zM26.8 4.4l1.4 1.7a9.4 9.4 0 0 1 11.6 0l1.4-1.7a11.7 11.7 0 0 0-14.4 0z"/>
  <rect x="48.5" y="1.5" width="24" height="11" rx="3.4" fill="none" stroke="#fff" stroke-opacity=".45"/><rect x="50.2" y="3.2" width="20.6" height="7.6" rx="2"/><path d="M74 5v4a2.2 2.2 0 0 0 0-4z" opacity=".5"/>
</svg>`;

/** Puts a screen in the iPhone: its edge, island, status bar and home line. */
async function frame(name, page) {
  const shot = (await page.screenshot()).toString("base64");
  const desk = await browser.newPage({ viewport: { width: PICTURE.width, height: PICTURE.height }, deviceScaleFactor: PICTURE.scale });
  await desk.setContent(`<style>
    body { margin: 0; }
    div { box-sizing: border-box; position: absolute; }
    .edge { inset: 0; border-radius: 74px; background: #2b2b2b; }
    .black { inset: 3px; border-radius: 71px; background: #000; }
    .screen { inset: 15px 15px; border-radius: 59px; overflow: hidden; background: url(data:image/png;base64,${shot}) 0 0 / 100% 100%; }
    .island { top: 12px; left: 50%; width: 128px; height: 37px; margin-left: -64px; border-radius: 20px; background: #000; }
    .time { top: 18px; left: 50px; color: #fff; font: 600 18px/26px -apple-system, sans-serif; }
    .status { top: 24px; right: 30px; line-height: 0; }
    .home { bottom: 9px; left: 50%; width: 146px; height: 5px; margin-left: -73px; border-radius: 3px; background: #fff; }
  </style><div class="edge"></div><div class="black"></div>
  <div class="screen"><div class="island"></div><div class="time">9:41</div><div class="status">${status}</div><div class="home"></div></div>`);
  await desk.waitForTimeout(300);
  const png = await desk.screenshot({ omitBackground: true });
  await sharp(png).webp({ quality: 86, alphaQuality: 100, effort: 6 }).toFile(file(`images/projects/gthrz/${name}.webp`));
  await desk.close();
  console.log(name);
}

try {
  const host = await open(NOOR, "Noor", "Alharbi");
  await go(host, "/");
  await frame("app-home", host);

  await go(host, "/discover");
  await frame("app-discover", host);

  await go(host, "/events/create");
  await host.getByText("Smart Planner", { exact: true }).click();
  await host.getByPlaceholder(/^Birthday for 20 friends/).fill("Pizza night at home for 12 friends, then a film.");
  await host.waitForTimeout(900);
  await frame("app-planner", host);

  await go(host, `${PIZZA.replace("/events/", "/events/edit/")}`);
  await scrollTo(host, "Place", 330);
  await frame("app-rules", host);

  await go(host, PIZZA);
  await host.getByText(/asking to join/).click();
  await host.waitForTimeout(900);
  await frame("app-guests", host);

  const guest = await open(FAISAL, "Faisal", "Omar");
  await go(guest, PIZZA);
  await frame("app-event", guest);

  await scrollTo(guest, "Who brings what", 522);
  await frame("app-bring", guest);
} finally {
  await browser.close();
}
