import type { CSSProperties } from "react";
import type { ProjectId } from "@/lib/projects";

/**
 * The colours each project's try-it was drawn on. No page shows the try-its
 * (src/components/portfolio/proof and scenes) at the moment; they are kept for
 * project pages. To place one: import its two stylesheets, set these colours on
 * a wrapper inside the frame in src/app/projects/gthrz/, and put the try-it on
 * top of its scene.
 */
const fields: Record<ProjectId, { field: string; ink: string; muted: string; accent: string }> = {
  naqah: { field: "#efd7b3", ink: "#2f1c0e", muted: "#6b4a2e", accent: "#8a4b1e" },
  gthrz: { field: "#141216", ink: "#f3eee6", muted: "#b5aeb8", accent: "#8b6cf0" },
  amanah: { field: "#f1ead9", ink: "#0e3b2e", muted: "#3b5546", accent: "#7a5a12" },
  kashta: { field: "#151b2e", ink: "#f3ece0", muted: "#b9b4c4", accent: "#f0945a" },
  tammeni: { field: "#0f3d33", ink: "#f1ead9", muted: "#b9c9bf", accent: "#d9b35a" },
  nasser: { field: "#050505", ink: "#f2f0eb", muted: "#9a9893", accent: "#d8d5ce" },
};

export function fieldStyle(id: ProjectId) {
  const { field, ink, muted, accent } = fields[id];
  return { "--field": field, "--field-ink": ink, "--field-muted": muted, "--accent": accent } as CSSProperties;
}
