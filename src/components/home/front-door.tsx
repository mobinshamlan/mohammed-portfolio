"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import type { PictureName } from "@/lib/pictures";
import { between } from "@/lib/random";
import { fitInBox, swellLine } from "@/lib/stretch";
import { useHydrated } from "@/lib/use-hydrated";
import { useInView } from "@/lib/use-in-view";
import { usePhone, useStill } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";

/** What people bring to the door. The app has a type for each of these. `cut`: how narrow its giant word is, from 0 to 1. */
const kinds: { word: string; picture: PictureName; open: PictureName; cut: number }[] = [
  { word: "Gathering", picture: "najdi-coffee", open: "najdi-coffee-open", cut: 0.5 },
  { word: "Eid dinner", picture: "najdi-dinner", open: "najdi-dinner-open", cut: 0.5 },
  { word: "Birthday", picture: "najdi-birthday", open: "najdi-birthday-open", cut: 0.3 },
  { word: "Graduation", picture: "najdi-graduation", open: "najdi-graduation-open", cut: 0.6 },
  { word: "House party", picture: "najdi-party", open: "najdi-party-open", cut: 0.4 },
];

/** The light from inside the house, which fills the page when the door opens. */
const LIGHT = "#ffc766";
/** A flashing screen can hurt people, so the page colour never changes faster than this. */
const COLOUR_GAP_MS = 450;

/**
 * The app's one idea as a front door. Every kind of gathering comes to it, and
 * its number stays hidden until the host opens it.
 */
export function FrontDoor({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLElement>(null);
  const top = useRef<HTMLSpanElement>(null);
  const bottom = useRef<HTMLSpanElement>(null);
  const sample = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(sample);
  const phone = usePhone();
  const still = useStill();
  const hydrated = useHydrated();
  const seen = useInView(stage, { threshold: 0.35 });
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [ready, setReady] = useState<ReadonlySet<PictureName>>(new Set());
  const turned = useRef(-Infinity);
  const frame = useRef(0);

  const playing = choice ?? !still;
  const kind = kinds[at];
  const next = (at + 1) % kinds.length;
  const running = playing && seen && !open && ready.has(kinds[next].picture);
  const words = open ? ["18 Sample Street", "Now they know"] : ["Gthrz", kind.word];

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setAt(next), between(750, 1250));
    return () => clearTimeout(timer);
  }, [running, next]);

  function turn() {
    const now = performance.now();
    if (now - turned.current < COLOUR_GAP_MS) return;
    turned.current = now;
    setOpen(!open);
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** The letters of the giant line under the mouse swell, as on the home page's last line. */
  function swell({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType !== "mouse" || still) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      for (const line of [top.current, bottom.current]) {
        const box = line?.parentElement?.getBoundingClientRect();
        if (line && box) swellLine(line, clientY > box.top - 20 && clientY < box.bottom + 20 ? clientX : undefined);
      }
    });
  }

  function settle() {
    cancelAnimationFrame(frame.current);
    for (const line of [top.current, bottom.current]) if (line) swellLine(line);
  }

  const place = useCallback(() => {
    if (!metrics) return;
    const cuts = open ? [0.3, 0.6] : [1, kind.cut];
    [top.current, bottom.current].forEach((line, i) => {
      // The first line hangs from the top of its box, the last one stands on the bottom.
      if (line) fitInBox(line, metrics, phone ? 0.08 + cuts[i] * 0.3 : cuts[i], !!i);
    });
  }, [metrics, phone, open, kind]);
  usePlacement(place);

  return (
    <header
      ref={stage}
      className="gz-stage"
      data-waiting={!metrics || undefined}
      data-lit={open ? "" : undefined}
      style={open ? ({ "--studio": LIGHT } as CSSProperties) : undefined}
      onPointerMove={swell}
      onPointerLeave={settle}
    >
      {children}
      <span ref={sample} hidden />
      <div className="gz-word gz-word-top" aria-hidden="true">
        <Stretched key={words[0]} ref={top} text={words[0]} />
      </div>
      <div className="gz-word gz-word-bottom" aria-hidden="true">
        <Stretched key={words[1]} ref={bottom} text={words[1]} />
      </div>
      <div className="gz-reel">
        <p className="gz-cap" aria-live="polite">
          {open
            ? "You pick when guests see it. It can wait until two hours before."
            : "An app for inviting people home. Guests don’t see your address until you say so."}
        </p>
        {/* The same as the button beside it, so it stays out of the Tab order. */}
        <button type="button" className="gz-door" tabIndex={-1} aria-hidden="true" onClick={turn}>
          {(hydrated ? kinds : kinds.slice(0, 1)).map(({ picture, open: opened }, i) => (
            <span key={picture} className={i === at ? "ms-on" : undefined}>
              {/* The closed door stays under the open one, so there is always a door. */}
              <Picture
                name={picture}
                sizes="(max-width: 760px) 300px, 400px"
                priority={i === 0}
                onReady={() => setReady((all) => new Set(all).add(picture))}
              />
              {hydrated && <Picture name={opened} sizes="(max-width: 760px) 300px, 400px" className={open ? "gz-open" : "gz-shut"} />}
            </span>
          ))}
        </button>
        <div className="gz-go">
          <button type="button" className="ms-shoe" onClick={turn}>
            {open ? "Hide it again" : "Show the address"}
          </button>
          {!open && (
            <button type="button" className="ms-plain" onClick={() => setChoice(!playing)}>
              {playing ? "Stop" : "Play"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
