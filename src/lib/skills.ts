import type { ProjectId } from "@/lib/projects";

/**
 * Skills with evidence. `projects` lists where each one was used, checked
 * against the repositories. `training` marks skills studied during the
 * completed Tuwaiq Academy AI Bootcamp.
 * A skill with neither is listed on the CV or from the QMUL degree.
 */

export type Skill = {
  name: string;
  projects?: ProjectId[];
  training?: boolean;
};

export type SkillGroup = {
  title: string;
  skills: Skill[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Languages",
    skills: [
      {
        name: "TypeScript",
        projects: ["naqah", "tammeni", "kashta", "amanah", "gthrz"],
      },
      { name: "JavaScript", projects: ["nasser"] },
      { name: "Python", projects: ["tammeni"] },
      { name: "SQL", projects: ["naqah", "amanah", "gthrz", "nasser"] },
      { name: "Java" },
      { name: "C++" },
    ],
  },
  {
    title: "Web and mobile",
    skills: [
      {
        name: "Next.js",
        projects: ["naqah", "tammeni", "kashta", "amanah"],
      },
      { name: "React", projects: ["naqah", "tammeni", "kashta", "amanah"] },
      { name: "React Native and Expo", projects: ["gthrz"] },
      {
        name: "Tailwind CSS",
        projects: ["naqah", "tammeni", "kashta", "amanah"],
      },
      { name: "Arabic and right-to-left interfaces", projects: ["naqah", "tammeni", "kashta", "amanah", "nasser"] },
      { name: "zustand", projects: ["naqah"] },
      { name: "Zod", projects: ["kashta"] },
    ],
  },
  {
    title: "Backend and data",
    skills: [
      {
        name: "Supabase",
        projects: ["naqah", "tammeni", "amanah", "gthrz"],
      },
      {
        name: "PostgreSQL and row-level security",
        projects: ["naqah", "tammeni", "amanah", "gthrz"],
      },
      { name: "FastAPI", projects: ["tammeni"] },
      { name: "Open-Meteo and SunCalc", projects: ["kashta"] },
      { name: "Vercel and Railway", projects: ["naqah", "tammeni", "amanah", "nasser"] },
      { name: "Web Push notifications", projects: ["nasser"] },
    ],
  },
  {
    title: "AI",
    skills: [
      { name: "OpenAI Realtime voice", projects: ["naqah", "tammeni"] },
      { name: "Twilio Voice", projects: ["naqah", "tammeni"] },
      { name: "Google Gemini", projects: ["amanah"] },
      { name: "Llama 4 Scout on Cloudflare Workers AI", projects: ["kashta"] },
      { name: "Guarding model output with schemas", projects: ["kashta"] },
      { name: "Prompt engineering", training: true },
      { name: "AI evaluation", training: true },
    ],
  },
  {
    title: "Tools and testing",
    skills: [
      { name: "Git and GitHub" },
      { name: "Vitest", projects: ["naqah"] },
      { name: "Playwright", projects: ["naqah"] },
      { name: "Figma" },
      { name: "Debugging" },
    ],
  },
  {
    title: "Coursework at QMUL",
    skills: [
      { name: "Object-oriented programming" },
      { name: "Algorithms and data structures" },
      { name: "Database systems" },
      { name: "Software engineering" },
      { name: "Operating systems" },
      { name: "Networks" },
      { name: "Web technology" },
    ],
  },
];
