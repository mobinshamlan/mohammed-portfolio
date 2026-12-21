"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/lib/contact";
import { DUNE_BOX, ridges } from "@/lib/dunes";
import { useHydrated } from "@/lib/use-hydrated";
import { Reveal } from "./reveal";

const profiles = [
  { name: "LinkedIn", href: contact.linkedin.href },
  { name: "GitHub", href: contact.github.href },
] as const;

function OutArrow() {
  return (
    <svg className="vb-close-arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
      <path d="M4 2h6v6M10 2 2.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The closing: the same six dunes at first light. The night that began in the
 * opening ends here, with one short line and the ways to write.
 */
export function Contact() {
  const hydrated = useHydrated();
  const address = useRef<HTMLParagraphElement>(null);
  const [feedback, setFeedback] = useState("");

  // The note clears itself, so pressing again says it again.
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(""), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setFeedback("Address copied.");
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        selection.selectAllChildren(address.current);
        setFeedback("Address selected. Copy it from here.");
      } else {
        setFeedback("Copy the address shown here.");
      }
    }
  }

  return (
    <section id="contact" className="vb-close" aria-labelledby="contact-title">
      <Reveal className="vb-close-text">
        <h2 id="contact-title" className="vb-close-title">
          <span>Morning in Riyadh.</span> <span>Let&rsquo;s talk.</span>
        </h2>
        <p className="vb-close-lead">Open to work in software and AI products.</p>

        <div className="vb-close-actions">
          <a href={`mailto:${contact.email}`} className="vb-btn vb-close-mail">
            Email me
          </a>
          {hydrated ? (
            <button type="button" className="vb-close-quiet" onClick={copyEmail}>
              Copy address
            </button>
          ) : null}
        </div>
        <p ref={address} className="vb-close-address">
          {/* If the address has to wrap, it breaks after the @, never mid-word. */}
          {contact.email.split("@")[0]}@<wbr />
          {contact.email.split("@")[1]}
        </p>
        <p className="vb-close-feedback" role="status">{feedback}</p>

        <ul className="vb-close-links">
          {profiles.map((profile) => (
            <li key={profile.name}>
              <a href={profile.href} className="vb-close-quiet" target="_blank" rel="noreferrer">
                {profile.name}
                <OutArrow />
                <span className="vb-sr"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>

      <svg className="vb-close-moon" viewBox="0 0 56 52" aria-hidden="true" focusable="false">
        <path d="M28 4 A22 22 0 0 0 28 48 A24 24 0 0 1 28 4Z" />
      </svg>

      <svg
        className="vb-close-dunes"
        viewBox={`0 0 ${DUNE_BOX.width} ${DUNE_BOX.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        {/* First light behind the farthest dune: a pale step, then the one warm line. */}
        <rect className="vb-close-glow" x="0" y="0" width={DUNE_BOX.width} height="60" />
        <rect className="vb-close-warm" x="0" y="26" width={DUNE_BOX.width} height="96" />
        {ridges
          .map((ridge, index) => ({ ridge, depth: index + 1 }))
          .reverse()
          .map(({ ridge, depth }) => (
            <g key={ridge.id} data-depth={depth}>
              <path className="vb-close-ridge" d={ridge.body} />
              <path className="vb-close-lee" d={ridge.lee} />
            </g>
          ))}
      </svg>
    </section>
  );
}
