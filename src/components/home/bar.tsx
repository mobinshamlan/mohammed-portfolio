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
  const [end, setEnd] = useState(false);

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
    // The last section is too short to reach the middle of a phone, so it counts once all of it shows.
    const last = new IntersectionObserver(([entry]) => setEnd(entry.intersectionRatio > 0.95), { threshold: [0.95, 1] });
    const contact = document.getElementById("contact");
    if (contact) last.observe(contact);
    return () => {
      observer.disconnect();
      last.disconnect();
    };
  }, []);

  return (
    <nav className="ms-bar" aria-label="Main">
      <a href="#home">Mohammed Bin Shamlan</a>
      {links.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={(end ? "contact" : here) === id ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
