"use client";

import { useSyncExternalStore } from "react";
import { themeKey as key } from "./theme-script";

export type GthrzTheme = "night" | "day";

const groundOf: Record<GthrzTheme, string> = { night: "#141216", day: "#efedf1" };
const nameOf: Record<GthrzTheme, string> = { night: "Night", day: "Day" };

const listeners = new Set<() => void>();

function root() {
  return document.querySelector<HTMLElement>(".gzp-root");
}

function current(): GthrzTheme {
  return root()?.dataset.theme === "day" ? "day" : "night";
}

function apply(theme: GthrzTheme) {
  const node = root();
  if (!node) return;
  if (theme === "day") node.dataset.theme = "day";
  else delete node.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", groundOf[theme]);
  try {
    localStorage.setItem(key, theme);
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Steps between the page's two themes. Shows the current theme's name and a
 * small capsule of its palette: the ground with its accent and text dots.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => "night" as GthrzTheme);
  const next: GthrzTheme = theme === "night" ? "day" : "night";
  return (
    <button
      type="button"
      className="gzp-theme"
      aria-label={`Theme: ${nameOf[theme]}. Switch to ${nameOf[next]}`}
      title={`Switch to ${nameOf[next]}`}
      onClick={() => apply(next)}
    >
      <span className="gzp-theme-capsule" aria-hidden="true">
        <span />
        <span />
      </span>
      <span className="gzp-theme-name">{nameOf[theme]}</span>
    </button>
  );
}
