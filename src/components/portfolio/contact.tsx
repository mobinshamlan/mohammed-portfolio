"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { contact } from "@/lib/contact";
import { useHydrated } from "@/lib/use-hydrated";
import { Reveal } from "./reveal";

const riyadhClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: contact.timeZone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function subscribeMinute(listener: () => void) {
  const timer = window.setInterval(listener, 30000);
  return () => window.clearInterval(timer);
}

function useRiyadhTime() {
  return useSyncExternalStore(
    subscribeMinute,
    () => riyadhClock.format(new Date()),
    () => null,
  );
}

const profiles = [
  { name: "LinkedIn", ...contact.linkedin },
  { name: "GitHub", ...contact.github },
] as const;

/**
 * The ending is the pass from the opening, taken off and turned over: the
 * back carries the address, the two profiles and the time in Riyadh.
 */
export function Contact() {
  const hydrated = useHydrated();
  const time = useRiyadhTime();
  const address = useRef<HTMLParagraphElement>(null);
  const [feedback, setFeedback] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setFeedback("Email address copied.");
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        selection.selectAllChildren(address.current);
        setFeedback("Address selected. Copy it manually.");
      } else {
        setFeedback("Copy the address on the pass.");
      }
    }
  }

  return (
    <section id="contact" className="vb-end" aria-labelledby="contact-title">
      <Reveal className="vb-end-inner">
        <div className="vb-end-copy">
          <h2 id="contact-title" className="vb-end-title">
            Let&rsquo;s talk. <span>I&rsquo;m open to a job in software or AI&nbsp;products.</span>
          </h2>
          <div className="vb-end-actions">
            <a href={`mailto:${contact.email}`} className="vb-btn vb-end-mail">
              Email me
            </a>
            {hydrated ? (
              <button type="button" className="vb-btn vb-btn-quiet" onClick={copyEmail}>
                Copy address
              </button>
            ) : null}
          </div>
          <p className="vb-end-feedback" role="status">{feedback}</p>
        </div>

        <div className="vb-end-desk">
          {/* The lanyard, lying loose beside the pass. */}
          <svg className="vb-end-strap" viewBox="0 0 300 200" aria-hidden="true" focusable="false">
            <path d="M 150 196 C 150 120, 60 120, 58 66 C 56 18, 128 6, 176 30 C 236 60, 226 132, 310 120" />
          </svg>
          <div className="vb-pass vb-pass-back">
            <span className="vb-pass-slot" aria-hidden="true" />
            <p className="vb-pass-back-name">Mohammed Bin Shamlan</p>
            <p ref={address} className="vb-pass-back-mail">
              {/* If the address has to wrap, it breaks after the @, never mid-word. */}
              {contact.email.split("@")[0]}@<wbr />
              {contact.email.split("@")[1]}
            </p>
            <ul className="vb-pass-back-links">
              {profiles.map((profile) => (
                <li key={profile.name}>
                  <a href={profile.href} target="_blank" rel="noreferrer">
                    <span>{profile.name}</span>
                    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                      <path d="M4 2h6v6M10 2 2.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="vb-sr"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="vb-pass-back-place">
              Riyadh, Saudi Arabia
              {time ? <span>{time} there now</span> : null}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
