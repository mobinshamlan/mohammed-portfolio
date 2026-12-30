"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { projectById } from "@/lib/projects";
import { fitLine, fitLineAt, swellLine } from "@/lib/stretch";
import { usePhone, useStill } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";

type StepName = "starts" | "asks" | "waits" | "sent" | "refused";

/** What a key does now. The screen shows its short name right above it, as old phones did. */
type Key = { label: string; says: string; to: StepName };

type Step = {
  /** The two lines of the page. Giant when there is something to shout, small while the address is hidden. */
  top: string;
  bottom: string;
  hushed?: boolean;
  /** How narrow each giant line is cut, from 0 to 1. */
  cut?: [number, number];
  says: string;
  from: string;
  text: string;
  green?: Key;
  red?: Key;
};

/** The days run by while Sara waits. */
const countdown = ["3 days", "1 day", "5 hours", "2 hours"];
/** Slow enough to read, and never a flashing screen. */
const COUNT_MS = 800;
/** A key stays down this long before its answer shows. */
const DOWN_MS = 150;
/** A flashing screen can hurt people, so the page colour never changes faster than this. */
const COLOUR_GAP_MS = 450;
/** A giant line that is too short for the page may be pulled this much wider. */
const PULL = 1.3;

/** The app's rule, with the host's two choices on: guests ask first, and the address appears two hours before. */
const steps: Record<StepName, Step> = {
  starts: {
    top: "Gthrz",
    bottom: "hides your address",
    cut: [1, 0.35],
    says: "An app for parties at home. Guests see your address only when you let them.",
    from: "Your party",
    text: "Friday, 10 PM. Address: hidden",
    green: { label: "Try", says: "Try it", to: "asks" },
  },
  asks: {
    top: "Can Sara",
    bottom: "come over?",
    cut: [0.8, 0.6],
    says: "Sara got your invite. She can’t see your address yet.",
    from: "From Sara",
    text: "Can I come on Friday? Where is it?",
    green: { label: "Yes", says: "Let her in", to: "waits" },
    red: { label: "No", says: "Say no", to: "refused" },
  },
  waits: {
    top: "your address is still hidden",
    bottom: "until two hours before the party",
    hushed: true,
    says: "Sara can come. You chose to show the address two hours before.",
    from: "To Sara",
    text: "You’re in! The address comes 2 hours before.",
  },
  sent: {
    top: "18 Sample Street",
    bottom: "Now Sara knows",
    cut: [0.3, 0.6],
    says: "It’s two hours before the party, so the app shows Sara your address.",
    from: "To Sara",
    text: "18 Sample St. See you at 10!",
    green: { label: "Again", says: "Start again", to: "starts" },
    red: { label: "No", says: "Say no instead", to: "refused" },
  },
  refused: {
    top: "Sara is not coming",
    bottom: "so she gets no address",
    hushed: true,
    says: "You said no, so she never sees where you live.",
    from: "To Sara",
    text: "Not this time.",
    green: { label: "Yes", says: "Say yes instead", to: "waits" },
    red: { label: "Again", says: "Start again", to: "starts" },
  },
};

/**
 * The app's one idea, played on an old phone. A guest asks where the party is.
 * While the address is hidden the page is quiet; when it arrives, it is the page.
 */
export function OldPhone({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLElement>(null);
  const top = useRef<HTMLSpanElement>(null);
  const bottom = useRef<HTMLSpanElement>(null);
  const sample = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(sample);
  const phone = usePhone();
  const still = useStill();
  const [name, setName] = useState<StepName>("starts");
  const [count, setCount] = useState(0);
  const [down, setDown] = useState<"green" | "red" | null>(null);
  const frame = useRef(0);
  const go = useRef<HTMLDivElement>(null);
  /** The buttons had the keyboard when one was pressed, so they get it back when they return. */
  const held = useRef(false);
  /** When the page last changed colour. */
  const turned = useRef(0);
  const step = steps[name];
  const sent = name === "sent";
  const waits = name === "waits";
  const left = countdown[sent ? countdown.length - 1 : count];

  useEffect(() => {
    const button = go.current?.querySelector("button");
    if (!held.current || !button) return;
    held.current = false;
    if (!go.current?.contains(document.activeElement)) button.focus({ preventScroll: true });
  }, [name]);

  function press(key: "green" | "red") {
    held.current = !!go.current?.contains(document.activeElement);
    setDown(key);
  }

  useEffect(() => {
    if (name !== "waits") return;
    // Asked for less motion: one wait, then the address.
    const last = still || count === countdown.length - 1;
    const timer = setTimeout(() => (last ? setName("sent") : setCount(count + 1)), count ? COUNT_MS : COUNT_MS * 2);
    return () => clearTimeout(timer);
  }, [name, count, still]);

  // The key goes down first, on the phone, whichever way it was pressed.
  useEffect(() => {
    if (!down) return;
    const to = steps[name][down]?.to;
    const timer = setTimeout(
      () => {
        setDown(null);
        if (!to) return;
        setCount(0);
        setName(to);
      },
      Math.max(DOWN_MS, COLOUR_GAP_MS - (performance.now() - turned.current)),
    );
    return () => clearTimeout(timer);
  }, [down, name]);

  useEffect(() => {
    turned.current = performance.now();
  }, [sent]);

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
    if (!metrics || step.hushed) return;
    [top.current, bottom.current].forEach((line, i) => {
      const box = line?.parentElement;
      if (!line || !box) return;
      const t = step.cut?.[i] ?? 0.5;
      let size = fitLine(line, box.clientWidth, phone ? 0.08 + t * 0.3 : t);
      const most = box.clientHeight / metrics.cap;
      if (size > most) {
        size = most;
        fitLineAt(line, box.clientWidth, size);
        // Its widest letters may still fall short of the page.
        const wide = line.getBoundingClientRect().width;
        if (wide < box.clientWidth - 1) fitLine(line, Math.min(box.clientWidth, wide * PULL), 1, size);
      }
      // The first line hangs from the top of its box, the last one stands on the bottom.
      line.style.top = `${i ? box.clientHeight - size * (metrics.cap + metrics.lead) : -size * metrics.lead}px`;
    });
  }, [metrics, phone, step]);
  usePlacement(place);

  return (
    <header
      ref={stage}
      className="gz-stage"
      data-step={name}
      data-quiet={step.hushed || !metrics || undefined}
      data-lit={sent ? "" : undefined}
      style={sent ? ({ "--studio": projectById.gthrz.colour } as CSSProperties) : undefined}
      onPointerMove={swell}
      onPointerLeave={settle}
    >
      {children}
      <span ref={sample} hidden />
      <div className="gz-word gz-word-top" aria-hidden="true">
        <Stretched key={step.top} ref={top} text={step.top} />
      </div>
      <div className="gz-word gz-word-bottom" aria-hidden="true">
        <Stretched key={step.bottom} ref={bottom} text={step.bottom} />
      </div>
      <p className="gz-hushed gz-hushed-top" aria-hidden="true">
        {step.top}
      </p>
      <p className="gz-hushed gz-hushed-bottom" aria-hidden="true">
        {step.bottom}
      </p>
      <div className="gz-reel">
        <p className="gz-cap" aria-live="polite">
          <span>{step.says}</span>
        </p>
        <div className="gz-phone">
          <Picture name="old-phone" sizes="(max-width: 760px) 210px, 260px" priority alt="An old mobile phone in a cowhide cover" />
          <div className="gz-lcd">
            <p>
              {step.from}
              <span aria-hidden="true">{waits || sent ? left : name === "asks" ? "✉" : ""}</span>
            </p>
            <p>{step.text}</p>
            <p aria-hidden="true">
              <span>{step.green?.label}</span>
              <span>{step.red?.label}</span>
            </p>
          </div>
          {/* The same two answers as the buttons beside the phone, so the keys stay out of the Tab order. */}
          <button type="button" className="gz-key gz-green" tabIndex={-1} aria-hidden="true" disabled={!step.green} data-down={down === "green" || undefined} onClick={() => setDown("green")} />
          <button type="button" className="gz-key gz-red" tabIndex={-1} aria-hidden="true" disabled={!step.red} data-down={down === "red" || undefined} onClick={() => setDown("red")} />
        </div>
        <div ref={go} className="gz-go">
          {waits && (
            <p className="gz-count" aria-hidden="true">
              {left}
              <small>before the party</small>
            </p>
          )}
          {step.green && (
            <button type="button" className="ms-shoe" onClick={() => press("green")}>
              {step.green.says}
            </button>
          )}
          {step.red && (
            <button type="button" className="ms-plain" onClick={() => press("red")}>
              {step.red.says}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
