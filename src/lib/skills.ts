import type { PictureName } from "@/lib/pictures";

/** One book each, from the top of the stack down. `spine` is where it sits in the picture, top and bottom. */
export const skills: { name: string; tools: string; pulled: PictureName; spine: [number, number] }[] = [
  {
    name: "Languages",
    tools: "TypeScript, SQL, JavaScript, Python, Java, C++",
    pulled: "books-1",
    spine: [0.149, 0.27],
  },
  {
    name: "Web and mobile",
    tools: "Next.js, React, React Native, Expo, Tailwind CSS, zustand, Zod",
    pulled: "books-2",
    spine: [0.271, 0.414],
  },
  {
    name: "Data",
    tools: "Supabase, PostgreSQL, FastAPI, Open-Meteo, Vercel, Web Push",
    pulled: "books-3",
    spine: [0.415, 0.524],
  },
  {
    name: "AI",
    tools: "OpenAI Realtime voice, Twilio Voice, Google Gemini, Llama 4 Scout, prompts and testing AI answers",
    pulled: "books-4",
    spine: [0.525, 0.666],
  },
  {
    name: "Arabic",
    tools: "Arabic screens, right to left from the start",
    pulled: "books-5",
    spine: [0.667, 0.779],
  },
  {
    name: "Tools",
    tools: "Git and GitHub, Vitest, Playwright, Figma",
    pulled: "books-6",
    spine: [0.78, 0.91],
  },
];
