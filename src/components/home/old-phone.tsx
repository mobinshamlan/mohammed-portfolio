"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { projectById } from "@/lib/projects";
import { fitLine, fitLineAt, type LetterMetrics } from "@/lib/stretch";
import { usePhone } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";

type StepName = "rings" | "asks" | "waits" | "sent" | "refused";

/** What a key does now. The screen shows its name right above it, as old phones did. */
type Key = { label: string; to: StepName };

type Step = {
  /** The giant words on each side of the phone. */
  left: string;
  right: string;
  says: string;
  hint?: string;
  top: string;
  text: ReactNode;
  green?: Key;
  red?: Key;
};

/** The days run by on the right while Sara waits. */
const countdown = ["3 days", "1 day", "5 hours", "2 hours"];
/** Slow enough to read, and never a flashing screen. */
const COUNT_MS = 750;

/** The app's rule, with approval on and the address set to appear two hours before. */
const steps: Record<StepName, Step> = {
  rings: {
    left: "Gthrz",
    right: "1 new",
    says: "Plan a gathering. Decide who gets the address.",
    hint: "Press the green key to read the message.",
    top: "Message",
    text: "1 new message from Sara",
    green: { label: "Read", to: "asks" },
  },
  asks: {
    left: "Where",
    right: "is it?",
    says: "Sara wants to come to your party. She also wants your home address.",
    hint: "Green lets her in. Red says no.",
    top: "From Sara",
    text: "Hi! Can I come to your party? Where is it?",
    green: { label: "Yes", to: "waits" },
    red: { label: "No", to: "refused" },
  },
  waits: {
    left: "Not yet",
    right: "",
    says: "You said yes. Your address still stays hidden until two hours before.",
    top: "To Sara",
    text: "You’re in! The address comes 2 hours before.",
  },
  sent: {
    left: "18 Sample",
    right: "Street",
    says: "Two hours before the party, the address reaches Sara by itself.",
    hint: "Try saying no to her.",
    top: "To Sara",
    text: "18 Sample St. See you at 10!",
    green: { label: "Again", to: "rings" },
    red: { label: "Say no", to: "refused" },
  },
  refused: {
    left: "Sorry",
    right: "Sara",
    says: "You said no, so she never sees where you live.",
    hint: "Try saying yes to her.",
    top: "To Sara",
    text: "Not this time.",
    green: { label: "Say yes", to: "waits" },
    red: { label: "Again", to: "rings" },
  },
};

/** The app's one idea on an old phone: a guest asks where the party is, and the host's answer decides what she gets. */
export function OldPhone() {
  const sample = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(sample);
  const [name, setName] = useState<StepName>("rings");
  const [count, setCount] = useState(0);
  const step = steps[name];
  const sent = name === "sent";

  useEffect(() => {
    if (name !== "waits") return;
    const timer = setTimeout(
      () => (count < countdown.length - 1 ? setCount(count + 1) : setName("sent")),
      count ? COUNT_MS : COUNT_MS * 2.4,
    );
    return () => clearTimeout(timer);
  }, [name, count]);

  function press(key?: Key) {
    if (!key) return;
    setCount(0);
    setName(key.to);
  }

  return (
    <div
      className="gz-call"
      data-step={name}
      data-lit={sent || name === "rings" ? "" : undefined}
      style={sent || name === "rings" ? ({ "--studio": projectById.gthrz.colour } as CSSProperties) : undefined}
    >
      <span ref={sample} hidden />
      <div className="gz-side">
        <Word key={step.left} text={step.left} metrics={metrics} />
        <p aria-live="polite">{step.says}</p>
      </div>
      <div className="gz-phone">
        <Picture name="old-phone" sizes="(max-width: 760px) 260px, 380px" priority alt="An old mobile phone in a cowhide cover" />
        <div className="gz-lcd">
          <p>
            {step.top}
            <span aria-hidden="true">{name === "rings" ? "✉" : countdown[sent ? countdown.length - 1 : count]}</span>
          </p>
          <p>{step.text}</p>
          <p aria-hidden="true">
            <span>{step.green?.label}</span>
            <span>{step.red?.label}</span>
          </p>
        </div>
        <button type="button" className="gz-key gz-green" aria-label={step.green?.label ?? "Green key"} aria-disabled={!step.green} onClick={() => press(step.green)} />
        <button type="button" className="gz-key gz-red" aria-label={step.red?.label ?? "Red key"} aria-disabled={!step.red} onClick={() => press(step.red)} />
      </div>
      <div className="gz-side">
        <Word key={step.right || countdown[count]} text={step.right || countdown[count]} metrics={metrics} />
        <p>{step.hint}</p>
      </div>
    </div>
  );
}

/** A giant word as wide as its side of the page, tall and narrow, but never past the height it is given. */
function Word({ text, metrics }: { text: string; metrics: LetterMetrics | null }) {
  const word = useRef<HTMLSpanElement>(null);
  const phone = usePhone();
  const place = useCallback(() => {
    const box = word.current?.parentElement;
    if (!metrics || !word.current || !box) return;
    const most = parseFloat(getComputedStyle(box).maxHeight) / metrics.cap;
    let size = fitLine(word.current, box.clientWidth, phone ? 0.1 : 0.05);
    if (size > most) {
      size = most;
      fitLineAt(word.current, box.clientWidth, size);
    }
    word.current.style.top = `${-size * metrics.lead}px`;
    box.style.height = `${size * metrics.cap}px`;
  }, [metrics, phone]);
  usePlacement(place);

  return (
    <div className="gz-word" aria-hidden="true" data-waiting={!metrics || undefined}>
      <Stretched ref={word} text={text} />
    </div>
  );
}
