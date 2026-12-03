"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { publicUrl } from "@/lib/site";
import { ThemeToggle } from "./theme";

export const repoUrl = "https://github.com/mobinshamlan/Gthrz";

const sections = [
  { id: "how", label: "How it works" },
  { id: "try", label: "Try it" },
  { id: "planner", label: "Planner" },
  { id: "built", label: "How it’s built" },
] as const;

/**
 * Gthrz's own header: its mark, the page's sections, the code, and one quiet
 * way back to the portfolio. On phones the sections fold into a menu.
 */
export function GthrzNav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  // Marks the section in view, so the header shows where the reader is.
  useEffect(() => {
    // The hero and the screens are watched too, so the highlight clears there.
    const ids: string[] = ["top", ...sections.map(({ id }) => id), "screens"];
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const id = visible[0].target.id;
        setActive(sections.some((s) => s.id === id) ? id : "");
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    // A tap or click outside the header closes the menu.
    function onPointer(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <header
      ref={header}
      className="gzp-nav"
      data-open={open || undefined}
      // Tabbing out of the header closes the menu, so it can't cover what gets focus next.
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (open && next instanceof Node && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <a href="#top" className="gzp-nav-brand" onClick={() => setOpen(false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={publicUrl("/images/projects/gthrz/logo.svg")} alt="" width={32} height={32} />
        Gthrz
      </a>

      <button
        ref={toggle}
        type="button"
        className="gzp-nav-toggle"
        aria-expanded={open}
        aria-controls="gzp-nav-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>

      <nav id="gzp-nav-menu" className="gzp-nav-menu" aria-label="Gthrz page">
        <ul className="gzp-nav-links">
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="gzp-nav-actions">
          <ThemeToggle />
          <Link href="/#work" className="gzp-nav-back">
            <span aria-hidden="true">←&nbsp;</span>All work
          </Link>
          <a href={repoUrl} className="gzp-btn gzp-nav-code" target="_blank" rel="noreferrer">
            Code on GitHub
            <span aria-hidden="true">↗</span>
            <span className="vb-sr"> (opens in a new tab)</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

/** A short Gthrz sign-off in place of the portfolio footer. */
export function GthrzFooter() {
  return (
    <footer className="gzp-footer">
      <p className="gzp-footer-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={publicUrl("/images/projects/gthrz/logo.svg")} alt="" width={28} height={28} />
        Gthrz
      </p>
      <p className="gzp-footer-credit">Built by Mohammed Bin Shamlan</p>
      <ul className="gzp-footer-links">
        <li>
          <a href={repoUrl} target="_blank" rel="noreferrer">
            Gthrz on GitHub<span aria-hidden="true">&nbsp;↗</span>
            <span className="vb-sr"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <Link href="/#work">
            <span aria-hidden="true">←&nbsp;</span>Back to the portfolio
          </Link>
        </li>
      </ul>
    </footer>
  );
}
