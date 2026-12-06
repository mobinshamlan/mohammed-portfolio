import type { CSSProperties } from "react";
import { publicUrl } from "@/lib/site";

/**
 * Every project on the portfolio, in the order they appear. Facts here were
 * checked against each repository or live demo; add numbers only with a source.
 */

export type ProjectId =
  | "naqah"
  | "tammeni"
  | "kashta"
  | "amanah"
  | "gthrz"
  | "nasser"
  | "experiment";

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  id: ProjectId;
  name: string;
  arabic: string;
  /** Month and year, from the repository's first and last commits. */
  dates: string;
  /**
   * The chapter on the home page, as a few short labelled answers in plain
   * words: the trouble, what it does, my part, the line I drew.
   */
  answers?: { label: string; text: string }[];
  /** Where the project opens from the index; defaults to its chapter. */
  href?: string;
  /** One line, under 90 characters, said in plain words. */
  tagline: string;
  /** Flat field colour for this project's chapter, and the ink that reads on it. */
  field: string;
  fieldInk: string;
  fieldMuted: string;
  accent: string;
  /** Whether the field is light; controls the frame chrome. */
  light: boolean;
  stack: string[];
  links: ProjectLink[];
  /** Shown when a repo is private or there is no live deploy. */
  linkNote?: string;
  /** The product's own hand-drawn name, shown in place of the typed one, with a short line under it. */
  wordmark?: { src: string; width: number; height: number; caption: string };
};

export const projects: Project[] = [
  {
    id: "naqah",
    name: "Naqah",
    arabic: "ناقة",
    dates: "Nov 2026",
    answers: [
      { label: "The trouble", text: "The owner lives in the city. Every ranch update means a call, a scroll back through a chat, or a drive." },
      { label: "What it does", text: "Phones the worker, asks the owner's questions one at a time, keeps the facts, then calls the owner." },
      { label: "My part", text: "I proposed the idea, led a team of five and was the main developer: the phone calls, the AI voice, the owner dashboard and the tests. Built with Next.js, Supabase, Twilio and OpenAI." },
      { label: "The line I drew", text: "The worker answers by phone. Naqah saves the answers and discards the audio." },
    ],
    tagline: "Daily phone reports for camel ranchers.",
    field: "#efd7b3",
    fieldInk: "#2f1c0e",
    fieldMuted: "#6b4a2e",
    accent: "#8a4b1e",
    light: true,
    stack: [
      "Next.js 16",
      "React 19",
      "Tailwind 4",
      "zustand",
      "Supabase",
      "Twilio Voice",
      "OpenAI Realtime",
      "Vitest",
      "Playwright",
    ],
    links: [
      { label: "Live demo", href: "https://naqah.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/justAbdulaziz10/Naqah" },
    ],
  },
  {
    id: "gthrz",
    name: "Gthrz",
    arabic: "",
    dates: "Mar–Sep 2026",
    answers: [
      { label: "The trouble", text: "An event invite can give away a home address before the host knows who's coming." },
      { label: "What it does", text: "Guests ask to join. The host can approve them and share the address closer to the event." },
      { label: "My part", text: "Solo: the app, the privacy settings and the AI planner. Built with React Native, Expo and Supabase." },
      { label: "The line I drew", text: "Hosts can set when the app shows the exact address and choose whether guest names and photos appear." },
    ],
    tagline: "Plan a gathering. Decide who joins and when they get the address.",
    field: "#141216",
    fieldInk: "#f3eee6",
    fieldMuted: "#b5aeb8",
    accent: "#8b6cf0",
    light: false,
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL"],
    links: [{ label: "Code on GitHub", href: "https://github.com/mobinshamlan/Gthrz" }],
  },
  {
    id: "amanah",
    name: "Amanah",
    arabic: "أمانة",
    dates: "Oct–Nov 2026",
    answers: [
      { label: "The trouble", text: "Lost things end up on a public board or group chat, which shows everyone more than it should." },
      { label: "What it does", text: "AI suggests matches. Staff check them, then send the owner a private link to prove the item is theirs." },
      { label: "My part", text: "I led a three-person Tuwaiq team, then rebuilt it on my own: the AI matching, private claim links and tools for staff. Built with Next.js, Supabase and Gemini." },
      { label: "The line I drew", text: "Item details stay private. Staff decisions go in a record that can't be changed." },
    ],
    tagline: "A private lost-and-found desk for organisations.",
    field: "#f1ead9",
    fieldInk: "#0e3b2e",
    fieldMuted: "#3b5546",
    accent: "#7a5a12",
    light: true,
    stack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Google Gemini",
      "Vercel",
    ],
    links: [
      { label: "Live site", href: "https://amanahz.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/mobinshamlan/Amanah" },
    ],
  },
  {
    id: "kashta",
    name: "Kashta",
    arabic: "كشتة",
    dates: "Nov 2026",
    answers: [
      { label: "The trouble", text: "Picking a night for a kashta means checking wind, dust, cloud and the moon for every site by hand." },
      { label: "What it does", text: "Scores the next seven nights at 62 campsites from the real forecast, and picks the best." },
      { label: "My part", text: "Solo: the forecasts, the scoring and the AI explanations. Built with Next.js, Open-Meteo and Llama 4 Scout." },
      { label: "The line I drew", text: "Weather rules set the score. AI explains it using only numbers from the forecast." },
    ],
    tagline: "A weather-based camping guide for Riyadh and nearby areas.",
    field: "#151b2e",
    fieldInk: "#f3ece0",
    fieldMuted: "#b9b4c4",
    accent: "#f0945a",
    light: false,
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind 4",
      "Zod",
      "SunCalc",
      "Open-Meteo",
      "Llama 4 Scout",
      "Cloudflare Workers AI",
    ],
    links: [
      { label: "Live app", href: "https://4kashta.vercel.app" },
      { label: "Code on GitHub", href: "https://github.com/mobinshamlan/kashta" },
    ],
  },
  {
    id: "tammeni",
    name: "Tammeni",
    arabic: "طمّني",
    dates: "Oct–Nov 2026",
    answers: [
      { label: "The trouble", text: "Parents hear about attendance, grades and exams late, buried in notifications, or not at all." },
      { label: "What it does", text: "A short call or text about each child, on the schedule the parent sets. Lulwa answers questions on the call." },
      { label: "My part", text: "I led a team of four and built the parents' dashboard, per-child alerts, scheduled sending and the demo studio. A teammate built the voice-call backend. Built with Next.js, Supabase, OpenAI and Twilio." },
      { label: "The line I drew", text: "Parents can set different alerts for each child, and for exams, attendance and grades." },
    ],
    tagline: "School updates for parents by text or phone call.",
    field: "#0f3d33",
    fieldInk: "#f1ead9",
    fieldMuted: "#b9c9bf",
    accent: "#d9b35a",
    light: false,
    stack: [
      "Next.js 16",
      "React 19",
      "Tailwind 4",
      "Supabase",
      "FastAPI",
      "OpenAI",
      "Twilio",
      "Vercel",
      "Railway",
    ],
    links: [
      { label: "Live demo", href: "https://tammeni-demo.vercel.app/welcome" },
      {
        label: "Code on GitHub",
        href: "https://github.com/mobinshamlan/Madrasati-AI-Assistant",
      },
    ],
  },
  {
    id: "nasser",
    name: "Nasser",
    arabic: "ناصر",
    dates: "Dec 2026",
    answers: [
      { label: "My part", text: "Solo, for a friend: the site and the dashboard he runs it from. Plain HTML, CSS and JavaScript, with Vercel Functions." },
    ],
    tagline: "A composer's songs, on one quiet page.",
    field: "#050505",
    fieldInk: "#f2f0eb",
    fieldMuted: "#9a9893",
    accent: "#d8d5ce",
    light: false,
    stack: ["HTML", "CSS", "JavaScript", "Vercel Functions", "Vercel Blob", "Neon Postgres", "Web Push"],
    links: [{ label: "Live site", href: "https://nassercomp.com" }],
    linkNote: "Code is private",
    wordmark: { src: publicUrl("/images/projects/nasser/signature.png"), width: 520, height: 380, caption: "ملحّن" },
  },
];

projects.push({
  id: "experiment",
  name: "Prompt Experiment",
  arabic: "",
  dates: "2026",
  href: "/experiment",
  tagline: "One brief, two prompts. The same portfolio built twice.",
  field: "#ded9d0",
  fieldInk: "#1c1c1a",
  fieldMuted: "#55534f",
  accent: "#4e2428",
  light: true,
  stack: ["Next.js", "TypeScript", "Tailwind CSS"],
  links: [
    { label: "Read the experiment", href: "/experiment" },
    { label: "Open Version A", href: "/version-a" },
  ],
});

/** The product's own app icon, taken from its live site or repo. Tammeni's is Lulu, a drawing. */
export function projectLogo(id: ProjectId) {
  return publicUrl(`/images/projects/${id}/logo.${id === "tammeni" ? "webp" : "svg"}`);
}

/** A project's field colours as CSS variables, for its chapter. */
export function fieldStyle(project: Project) {
  return {
    "--field": project.field,
    "--field-ink": project.fieldInk,
    "--field-muted": project.fieldMuted,
    "--accent": project.accent,
  } as CSSProperties;
}

export const projectById = Object.fromEntries(
  projects.map((project) => [project.id, project]),
) as Record<ProjectId, Project>;

/** Only Gthrz, which is not deployed, keeps its own page; the rest open on the home page. */
export function projectPage(project: Pick<Project, "id" | "href">) {
  if (project.href) return project.href;
  return project.id === "gthrz" ? "/projects/gthrz" : `/#${project.id}`;
}
