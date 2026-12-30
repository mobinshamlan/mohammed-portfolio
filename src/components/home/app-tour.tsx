"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { publicUrl } from "@/lib/site";
import { fitInBox } from "@/lib/stretch";
import { usePhone } from "@/lib/use-media";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";
import { Tops } from "./tops";

/** Real screens of the app, in the order a party happens. */
const screens = [
  {
    file: "home",
    word: "Plan it",
    says: "All your parties are here. One button makes a new one.",
  },
  {
    file: "create-event-settings",
    word: "Set rules",
    says: "Pick when guests see the address, and if they see each other’s names and photos.",
  },
  {
    file: "event-details",
    word: "Invite",
    says: "This is what a guest sees. The address is not there yet: “revealed 2h before”.",
  },
  {
    file: "event-details2",
    word: "Share",
    says: "The plan for the night, and a list of what to bring. Each guest claims something.",
  },
];

/** One iPhone that stays still while the page scrolls; its screen and the words around it cut to the next step. */
export function AppTour() {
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
    if (metrics && word.current && screen) fitInBox(word.current, metrics, phone ? 0.25 : 0.7, true);
  }, [metrics, phone, screen]);
  usePlacement(place);

  return (
    <section className="gz-tour" id="app" aria-label="The app">
      <div ref={marks} className="gz-marks" aria-hidden="true">
        {screens.map(({ file }) => (
          <span key={file} />
        ))}
      </div>
      <div className="gz-pinned">
        <Tops title="The app" fact="real screens" hint="keep scrolling" />
        <ol className="ms-sr">
          {screens.map(({ file, word, says }) => (
            <li key={file}>
              {word}: {says}
            </li>
          ))}
        </ol>
        <div className="gz-reel gz-tour-reel" aria-hidden="true">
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
          </div>
          <p className="gz-step">
            {at + 1} of {screens.length}
          </p>
        </div>
        <div className="gz-word gz-word-bottom" aria-hidden="true" data-waiting={!metrics || undefined}>
          <Stretched key={screen.word} ref={word} text={screen.word} />
        </div>
      </div>
    </section>
  );
}
