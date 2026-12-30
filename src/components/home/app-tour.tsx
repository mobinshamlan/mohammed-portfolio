"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { publicUrl } from "@/lib/site";
import { fitInBox } from "@/lib/stretch";
import { usePhone } from "@/lib/use-media";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";

type Screen = {
  file: string;
  /** The giant word under the iPhone. `cut`: how narrow it is, from 0 to 1. */
  word: string;
  cut: number;
  says: string;
  /** The part of the screen the words talk about: left, top, width and height, in percent. */
  ring?: [number, number, number, number];
};

/** Real screens of the app, in the order a get-together happens. */
const screens: Screen[] = [
  {
    file: "app-home",
    word: "Gthrz",
    cut: 1,
    says: "An app for getting people together: a pizza night, a coffee, a birthday.",
  },
  {
    file: "app-discover",
    word: "Discover",
    cut: 0.8,
    says: "Find something to join: a football match, a house party, a game night.",
  },
  {
    file: "app-planner",
    word: "Ask AI",
    cut: 0.9,
    says: "Write one sentence. AI suggests a title, a dress code and what to bring.",
    ring: [4.6, 64.4, 90.8, 16.8],
  },
  {
    file: "app-rules",
    word: "Set rules",
    cut: 0.6,
    says: "Your home, your rules: you pick who sees the address, and when.",
    ring: [4.6, 48, 90.8, 18.6],
  },
  {
    file: "app-guests",
    word: "Invite",
    cut: 0.9,
    says: "Friends ask to join with your code. You let each one in, or say no.",
    ring: [4.6, 37, 90.8, 17.4],
  },
  {
    file: "app-event",
    word: "Reveal",
    cut: 0.8,
    says: "The address shows when you want. Here, the host picked 2 hours before.",
    ring: [4.6, 76.6, 81, 5],
  },
  {
    file: "app-bring",
    word: "Share",
    cut: 0.9,
    says: "Everyone sees the plan for the night, and picks something to bring.",
    ring: [4.6, 37.4, 90.8, 47.8],
  },
];

const ring = ([left, top, width, height]: NonNullable<Screen["ring"]>) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

/** The first screen of the page: one iPhone that stays still while the page scrolls. Its screen and the words around it cut to the next step. */
export function AppTour({ children }: { children: ReactNode }) {
  const marks = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(word);
  const phone = usePhone();
  const [at, setAt] = useState(0);
  const screen = screens[at];

  // The mark in the middle of the window is the step on show.
  useEffect(() => {
    const all = [...(marks.current?.children ?? [])];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) if (isIntersecting) setAt(all.indexOf(target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    all.forEach((mark) => observer.observe(mark));
    return () => observer.disconnect();
  }, []);

  const place = useCallback(() => {
    if (metrics && word.current && screen) fitInBox(word.current, metrics, phone ? 0.08 + screen.cut * 0.3 : screen.cut, true);
  }, [metrics, phone, screen]);
  usePlacement(place);

  return (
    <header className="gz-tour" style={{ "--screens": screens.length } as CSSProperties}>
      <div ref={marks} className="gz-marks" aria-hidden="true">
        {screens.map(({ file }) => (
          <span key={file} />
        ))}
      </div>
      <div className="gz-pinned">
        {children}
        <ol className="ms-sr">
          {screens.map(({ file, word, says }) => (
            <li key={file}>
              {word}: {says}
            </li>
          ))}
        </ol>
        <div className="gz-reel" aria-hidden="true">
          <p className="gz-cap">{screen.says}</p>
          <div className="gz-iphone">
            {screens.map(({ file }, i) => (
              <Image
                key={file}
                src={publicUrl(`/images/projects/gthrz/${file}.webp`)}
                alt=""
                width={455}
                height={952}
                className={i === at ? "ms-on" : undefined}
                decoding="sync"
                unoptimized
              />
            ))}
            {screen.ring && <i style={ring(screen.ring)} />}
          </div>
          <p className="gz-step">
            {at + 1} of {screens.length}
            {at < screens.length - 1 && <small>keep scrolling</small>}
          </p>
        </div>
        <div className="gz-word" aria-hidden="true" data-waiting={!metrics || undefined}>
          <Stretched key={screen.word} ref={word} text={screen.word} />
        </div>
      </div>
    </header>
  );
}
