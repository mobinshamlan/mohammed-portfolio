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
    body: "No passwords. A code arrives by text message.",
    detail: "",
  },
  {
    icon: <LockIcon />,
    title: "Address kept safe",
    body: "The server, not just the screen, keeps the address hidden until the host's rules allow it.",
    detail: (
      <>
        <CheckIcon />
        <a
          href="https://github.com/mobinshamlan/Gthrz/blob/main/supabase/tests/event_privacy_rls.test.sql"
          className="gzp-ext"
          target="_blank"
          rel="noreferrer"
        >
          9 automated tests check this<span className="vb-sr"> (opens the test file in a new tab)</span>
        </a>
      </>
    ),
  },
  {
    icon: <SparkIcon />,
    title: "Smart Planner",
    body: "Describe the event, and AI suggests the details.",
    detail: "",
  },
  {
    icon: <BellIcon />,
    title: "Live updates",
    body: "Requests and changes show up live, with phone alerts.",
    detail: "",
  },
];

export function GthrzBuilt() {
  return (
    <section id="built" className="gzp-section gzp-built" aria-labelledby="built-title">
      <Reveal>
        <p className="gzp-kicker">How it&rsquo;s built</p>
        <h2 id="built-title" className="gzp-h2">
          Built by one person, end to end.
        </h2>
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
              {part.detail ? <p className="gzp-built-detail">{part.detail}</p> : null}
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="gzp-built-foot">
        <p>Built with React Native, Expo and Supabase. Not in the app stores yet.</p>
        <a href="https://github.com/mobinshamlan/Gthrz" className="gzp-ext" target="_blank" rel="noreferrer">
          Read the code on GitHub
          <span aria-hidden="true"> ↗</span>
          <span className="vb-sr"> (opens in a new tab)</span>
        </a>
      </Reveal>
    </section>
  );
}
