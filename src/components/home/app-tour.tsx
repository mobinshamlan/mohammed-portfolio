"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { projectById } from "@/lib/projects";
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
    file: "discover",
    word: "Gthrz",
    cut: 1,
    says: "An app for getting people together: a pizza night, a hike, a birthday.",
  },
  {
    file: "ai-planner",
    word: "Ask AI",
    cut: 0.9,
    says: "Write one sentence. AI suggests a title, a dress code and what to bring.",
    ring: [5.5, 67.8, 89, 17],
  },
  {
    file: "create-event-settings",
    word: "Set rules",
    cut: 0.6,
    says: "Your home, your rules: you pick who sees the address, and when.",
    ring: [8.5, 43.8, 84, 20.8],
  },
  {
    file: "home",
    word: "Invite",
    cut: 0.9,
    says: "Friends join with a code. You can say yes or no to each one first.",
    ring: [8, 25, 85, 8],
  },
  {
    file: "event-details",
    word: "Reveal",
    cut: 0.8,
    says: "The address shows when you want. Here, the host picked 2 hours before.",
    ring: [6.5, 64, 50, 3.8],
  },
  {
    file: "event-details2",
    word: "Share",
    cut: 0.9,
    says: "Everyone sees the plan for the night, and picks something to bring.",
    ring: [5.8, 45.3, 88.4, 42],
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
            {screen.ring && <i style={{ ...ring(screen.ring), "--ring": projectById.gthrz.colour } as CSSProperties} />}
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
