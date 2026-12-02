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
    title: "Address locked in the database",
    body: "Only the host, and allowed guests at the right time, can read it.",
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
    detail: "OpenAI gpt-5-mini via a Supabase function",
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
          What&rsquo;s inside.
        </h2>
      </Reveal>

      <ul className="gzp-built-parts">
        {parts.map((part, index) => (
          <li key={part.title}>
            <Reveal delay={index * 0.04} className="gzp-built-part">
              <span className="gzp-built-icon">{part.icon}</span>
              <h3 className="gzp-built-title">{part.title}</h3>
              <p className="gzp-built-body">{part.body}</p>
              <p className="gzp-built-detail">{part.detail}</p>
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="gzp-built-foot">
        <p>React Native · Expo · TypeScript · Supabase</p>
        <a href="https://github.com/mobinshamlan/Gthrz" className="gzp-ext" target="_blank" rel="noreferrer">
          Code on GitHub
          <span aria-hidden="true"> ↗</span>
          <span className="vb-sr"> (opens in a new tab)</span>
        </a>
        <p className="gzp-built-gaps">
          Not done yet: not in the app stores, and the guest limit is checked in the app only.
        </p>
      </Reveal>
    </section>
  );
}
