"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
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

function OutArrow() {
  return (
    <svg className="vb-reach-arrow" viewBox="0 0 12 12" width="14" height="14" aria-hidden="true" focusable="false">
      <path d="M4 2h6v6M10 2 2.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A round postmark: the city around the rim, the local time in the middle. */
function Postmark({ time }: { time: string | null }) {
  const rim = useId();
  return (
    <div className="vb-reach-stamp" aria-hidden="true">
      <svg viewBox="0 0 120 120" focusable="false">
        <defs>
          <path id={rim} d="M 60 60 m -45 0 a 45 45 0 1 1 90 0 a 45 45 0 1 1 -90 0" />
        </defs>
        <circle cx="60" cy="60" r="57" className="vb-reach-stamp-ring" />
        <circle cx="60" cy="60" r="34" className="vb-reach-stamp-ring vb-reach-stamp-inner" />
        <text className="vb-reach-stamp-rim">
          <textPath href={`#${rim}`} textLength="282" lengthAdjust="spacing">
            RIYADH · SAUDI ARABIA · RIYADH · SAUDI ARABIA ·
          </textPath>
        </text>
      </svg>
      <span className="vb-reach-stamp-time">
        {time ?? "Riyadh"}
        {time ? <small>local time</small> : null}
      </span>
    </div>
  );
}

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
        setFeedback("Copy the address shown below.");
      }
    }
  }

  return (
    <section id="contact" className="vb-contact vb-talk" aria-labelledby="contact-title">
      <Reveal className="vb-reach">
        <div className="vb-reach-note">
          <p className="vb-reach-statuses">
            <span className="vb-reach-status">{contact.status}</span>
            <span className="vb-reach-status" data-tone="now">{contact.now}</span>
          </p>
          <h2 id="contact-title" className="vb-reach-title">Get in touch</h2>
          <p className="vb-reach-lead">
            I&rsquo;m building my own AI products and open to a job in software or AI products. Let&rsquo;s keep in touch.
          </p>
          <div className="vb-reach-actions">
            <a href={`mailto:${contact.email}`} className="vb-btn vb-reach-mail">
              Email me
            </a>
            {hydrated ? (
              <button type="button" className="vb-btn vb-btn-quiet vb-reach-copy" onClick={copyEmail}>
                Copy address
              </button>
            ) : null}
          </div>
          <div className="vb-reach-mailbox">
            <p ref={address} className="vb-reach-address">
              {/* If the address has to wrap, it breaks after the @, never mid-word. */}
              {contact.email.split("@")[0]}@<wbr />
              {contact.email.split("@")[1]}
            </p>
            <p className="vb-reach-feedback" role="status">{feedback}</p>
          </div>
        </div>

        <div className="vb-reach-card">
          <div className="vb-reach-place">
            <p className="vb-reach-label">From</p>
            <p className="vb-reach-city">Saudi Arabia</p>
            <p className="vb-reach-based">
              Based in Riyadh
              {time ? <span className="vb-sr">, {time} local time</span> : null}
            </p>
          </div>
          <Postmark time={time} />
          <ul className="vb-reach-links">
            {profiles.map((profile) => (
              <li key={profile.name}>
                <a href={profile.href} target="_blank" rel="noreferrer">
                  <span className="vb-reach-link-name">{profile.name}</span>
                  <span className="vb-reach-link-handle">{profile.label}</span>
                  <OutArrow />
                  <span className="vb-sr"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
