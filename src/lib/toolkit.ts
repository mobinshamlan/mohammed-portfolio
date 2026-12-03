import { projectById, projects, type ProjectId } from "@/lib/projects";
import { skillGroups } from "@/lib/skills";

export type ToolkitProjectId = Exclude<ProjectId, "experiment">;

function isWorkChapter(id: ProjectId): id is ToolkitProjectId {
  return id !== "experiment";
}

export const toolkitProjects = projects.map(({ id }) => id).filter(isWorkChapter);

/**
 * Each product's thread colour: its own field or accent, lifted where the
 * field itself is too dark to read on navy. Used wherever a product is named
 * in colour outside its chapter: the Skills ledger and the Jump to dialog.
 */
export const projectThreads: Record<ToolkitProjectId, string> = {
  naqah: `color-mix(in srgb, ${projectById.naqah.field} 76%, ${projectById.naqah.accent})`,
  tammeni: `color-mix(in srgb, ${projectById.tammeni.field} 40%, ${projectById.tammeni.fieldInk})`,
  seet: projectById.seet.field,
  kashta: projectById.kashta.accent,
  amanah: projectById.amanah.field,
  gthrz: `color-mix(in srgb, ${projectById.gthrz.accent} 72%, var(--sand))`,
  nasser: projectById.nasser.fieldMuted,
};

const projectEvidence = new Map(
  skillGroups.flatMap(({ skills }) =>
    skills.map(({ name, projects = [] }) => [name, projects.filter(isWorkChapter)] as const),
  ),
);

function tool<Mark extends string>(
  name: string,
  mark: Mark,
  usedIn: readonly ToolkitProjectId[],
) {
  return { name, mark, projects: usedIn };
}

function skill<Mark extends string>(name: string, mark: Mark, evidence = name) {
  return tool(name, mark, projectEvidence.get(evidence) ?? []);
}

function stackTool<Mark extends string>(name: string, mark: Mark) {
  return tool(name, mark, toolkitProjects.filter((id) => projectById[id].stack.includes(name)));
}

// Deployed on Vercel: a *.vercel.app link, or Vercel in the stack for a site on its own domain.
const vercelProjects = toolkitProjects.filter(
  (id) =>
    projectById[id].links.some(({ href }) => /^https:\/\/[^/]+\.vercel\.app(?:\/|$)/.test(href)) ||
    projectById[id].stack.some((item) => item.startsWith("Vercel")),
);

export const toolkitGroups = [
  {
    title: "AI & messaging",
    tools: [
      skill("OpenAI Realtime", "openai", "OpenAI Realtime voice"),
      skill("Twilio Voice", "twilio"),
      skill("Anthropic Claude", "claude", "Anthropic Claude with tools"),
      skill("Google Gemini", "gemini"),
      skill("Llama 4 Scout", "llama", "Llama 4 Scout on Cloudflare Workers AI"),
      stackTool("WhatsApp Cloud API", "whatsapp"),
    ],
  },
  {
    title: "Web & mobile",
    tools: [
      skill("Next.js", "next"),
      skill("React", "react"),
      skill("TypeScript", "typescript"),
      skill("Tailwind CSS", "tailwind"),
      skill("React Native", "react", "React Native and Expo"),
      skill("Expo", "expo", "React Native and Expo"),
    ],
  },
  {
    title: "Servers & data",
    tools: [
      skill("Supabase", "supabase"),
      skill("PostgreSQL", "postgres", "PostgreSQL and row-level security"),
      skill("SQL", "sql"),
      skill("Python", "python"),
      skill("FastAPI", "fastapi"),
      skill("Open-Meteo", "weather", "Open-Meteo and SunCalc"),
    ],
  },
  {
    title: "Testing & hosting",
    tools: [
      skill("Vitest", "vitest"),
      skill("Playwright", "playwright"),
      tool("Vercel", "vercel", vercelProjects),
      stackTool("Railway", "railway"),
    ],
  },
].map((group) => ({
  ...group,
  tools: group.tools.filter(({ projects }) => projects.length > 0),
}));

export type ToolkitMark = (typeof toolkitGroups)[number]["tools"][number]["mark"];
