import type { ReactNode } from "react";
import { Reveal } from "../reveal";
import { CheckIcon, LockIcon, SparkIcon } from "./icons";

function PhoneIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="7" y="3" width="10" height="18" rx="2.2" />
      <path d="M10.5 18h3" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5l1.5-1.5ZM10 20.5h4" />
    </svg>
  );
}

type Part = { icon: ReactNode; title: string; body: string; detail: ReactNode };

const parts: Part[] = [
  {
    icon: <PhoneIcon />,
    title: "Phone sign-in",
    body: "Log in with a code sent by SMS.",
    detail: "Supabase Auth",
  },
  {
    icon: <LockIcon />,
    title: "Address rules",
    body: "Only the host and approved guests can read it, at the time the host picks. Or anyone, if the host opens a public event to all viewers.",
    detail: (
      <>
        <CheckIcon />9 automated tests check this
      </>
    ),
  },
  {
    icon: <SparkIcon />,
    title: "AI Smart Planner",
    body: "One sentence in, suggestions out. The host accepts each one.",
    detail: "OpenAI gpt-5-mini, called from a Supabase function",
  },
  {
    icon: <BellIcon />,
    title: "Live updates",
    body: "Event pages update live, and push alerts reach the phone.",
    detail: "Supabase Realtime · Expo Notifications",
  },
];

export function GthrzBuilt() {
  return (
    <section id="built" className="gzp-section gzp-built" aria-labelledby="built-title">
      <Reveal>
        <p className="gzp-kicker">How it&rsquo;s built</p>
        <h2 id="built-title" className="gzp-h2">
          The address is locked in the database.
        </h2>
        <p className="gzp-intro">
          A React Native app on Supabase, built alone. The database decides who can read the
          address, so a phone never gets what it isn&rsquo;t allowed to show.
        </p>
      </Reveal>

      <ul className="gzp-built-parts">
        {parts.map((part, index) => (
          <li key={part.title}>
            <Reveal delay={index * 0.04} className="gzp-built-part">
              <h3 className="gzp-built-title">
                <span className="gzp-built-icon">{part.icon}</span>
                {part.title}
              </h3>
              <p className="gzp-built-body">{part.body}</p>
              <p className="gzp-built-detail">{part.detail}</p>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="gzp-built-foot">
        <p>Not done yet: not in the app stores, and the guest limit is checked in the app only.</p>
        <a href="https://github.com/mobinshamlan/Gthrz" className="gzp-ext" target="_blank" rel="noreferrer">
          Read the code on GitHub
          <span aria-hidden="true"> ↗</span>
          <span className="vb-sr"> (opens in a new tab)</span>
        </a>
      </Reveal>
    </section>
  );
}
