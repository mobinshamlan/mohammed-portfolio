"use client";

import { useEffect, useState } from "react";

const links = [
  { id: "work", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

/** Sticks to the top under the opening and underlines the section in the middle of the screen. */
export function Bar() {
  const [here, setHere] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setHere((was) => (isIntersecting ? target.id : was === target.id ? "" : was));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="ms-bar" aria-label="Main">
      <a href="#home">Mohammed Bin Shamlan</a>
      {links.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
