import { publicUrl } from "@/lib/site";

/**
 * Every project on the portfolio, in the order they appear. Facts here were
 * checked against each repository or live demo; add numbers only with a source.
 */

export type ProjectId = "naqah" | "gthrz" | "amanah" | "kashta" | "tammeni" | "nasser";

export type Project = {
  id: ProjectId;
  name: string;
  /** One line, said in plain words. */
  tagline: string;
  /** Beside the name in the grid. */
  month: string;
  /** From the repository's first and last commits. */
  dates: string;
  /** The colour that fills the page when this project's picture stops, taken from the picture. Light enough for black words. */
  colour: string;
  problem?: string;
  does: string;
  part: string;
  madeWith: string;
  links: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    id: "naqah",
    name: "Naqah",
    tagline: "Daily phone reports for camel ranchers.",
    month: "Nov",
    dates: "Nov 2026",
    colour: "#f7ae1b",
    problem: "The owner lives in the city. Every ranch update means a call, a scroll back through a chat, or a drive.",
    does: "It phones the worker, asks the owner’s questions one at a time, keeps the facts, then calls the owner.",
    part: "I proposed the idea, led a team of five and was the main developer: the phone calls, the AI voice, the owner dashboard and the tests.",
    madeWith: "Next.js, Supabase, Twilio Voice, OpenAI Realtime, Playwright",
    links: [
      { label: "Open the demo", href: "https://naqah.vercel.app" },
      { label: "Code", href: "https://github.com/justAbdulaziz10/Naqah" },
    ],
  },
  {
    id: "gthrz",
    name: "Gthrz",
    tagline: "Plan a gathering. Decide who gets the address.",
    month: "Sep",
    dates: "Mar to Sep 2026",
    colour: "#f07a92",
    problem: "An event invite can give away a home address before the host knows who’s coming.",
    does: "The host can make guests ask first, and picks when the address shows.",
    part: "All of it, alone: the app, the privacy settings and the AI planner.",
    madeWith: "React Native, Expo, TypeScript, Supabase, PostgreSQL",
    links: [
      { label: "Try the test version", href: "https://gthrz-git-phone-release-fixes-mo-4c90.vercel.app" },
      { label: "Code", href: "https://github.com/mobinshamlan/Gthrz" },
    ],
  },
  {
    id: "amanah",
    name: "Amanah",
    tagline: "A private lost-and-found desk.",
    month: "Nov",
    dates: "Oct to Nov 2026",
    colour: "#1fae5b",
    problem: "Lost things end up on a public board or group chat, which shows everyone more than it should.",
    does: "AI suggests matches. Staff check them, then send the owner a private link to prove the item is theirs.",
    part: "I led a three-person Tuwaiq team, then rebuilt it on my own: the AI matching, private claim links and tools for staff.",
    madeWith: "Next.js, TypeScript, Tailwind CSS, Supabase, Google Gemini",
    links: [
      { label: "Open the site", href: "https://amanahz.vercel.app" },
      { label: "Code", href: "https://github.com/mobinshamlan/Amanah" },
    ],
  },
  {
    id: "kashta",
    name: "Kashta",
    tagline: "The best night to camp in Saudi Arabia.",
    month: "Nov",
    dates: "Nov 2026",
    colour: "#ff8a2a",
    problem: "Picking a night to camp means checking wind, dust, cloud and the moon for every site by hand.",
    does: "It scores the next seven nights at 62 campsites from the real forecast, and picks the best.",
    part: "All of it, alone: the forecasts, the scoring and the AI explanations.",
    madeWith: "Next.js, Open-Meteo, SunCalc, Zod, Llama 4 Scout",
    links: [
      { label: "Open the app", href: "https://kashtah.vercel.app" },
      { label: "Code", href: "https://github.com/mobinshamlan/kashta" },
    ],
  },
  {
    id: "tammeni",
    name: "Tammeni",
    tagline: "School news for parents, by phone or text.",
    month: "Nov",
    dates: "Oct to Nov 2026",
    colour: "#f2564d",
    problem: "Parents hear about attendance, grades and exams late, buried in notifications, or not at all.",
    does: "A short call or text about each child, on the schedule the parent sets. Lulwa answers questions on the call.",
    part: "I led a team of four and built the parents’ dashboard, per-child alerts, scheduled sending and the demo studio. A teammate built the voice-call backend.",
    madeWith: "Next.js, Supabase, FastAPI, OpenAI, Twilio",
    links: [
      { label: "Open the demo", href: "https://tammeni-demo.vercel.app/welcome" },
      { label: "Code", href: "https://github.com/mobinshamlan/Madrasati-AI-Assistant" },
    ],
  },
  {
    id: "nasser",
    name: "Nasser",
    tagline: "A composer’s songs, on one quiet page.",
    month: "Dec",
    dates: "Dec 2026",
    colour: "#5cb4f5",
    does: "It plays his songs on one quiet page. He runs it himself from a private dashboard.",
    part: "All of it, alone, for a friend.",
    madeWith: "HTML, CSS, JavaScript, Vercel Functions, Neon Postgres, Web Push",
    links: [{ label: "Open the site", href: "https://nassercomp.com" }],
  },
];

export const projectById = Object.fromEntries(projects.map((project) => [project.id, project])) as Record<
  ProjectId,
  Project
>;

/** Where old case-study links go: Gthrz has its own page, the rest open on the home page. */
export function projectPage({ id }: Pick<Project, "id">) {
  return id === "gthrz" ? "/projects/gthrz" : `/#${id}`;
}

/** The product's own app icon, taken from its live site or repo. Tammeni's is Lulu, a drawing. */
export function projectLogo(id: ProjectId) {
  return publicUrl(`/images/projects/${id}/logo.${id === "tammeni" ? "webp" : "svg"}`);
}
