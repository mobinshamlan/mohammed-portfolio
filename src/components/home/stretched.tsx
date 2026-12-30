"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Ref, type RefObject } from "react";
import { fitLineAt, loadMetrics, type LetterMetrics } from "@/lib/stretch";

/** A giant word, one box per letter so each can be cut to its own width. */
export function Stretched({ text, ref }: { text: string; ref: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className="ms-fit" aria-hidden="true">
      {[...text].map((letter, i) => (
        <span key={i} data-gap={letter === " " || undefined}>{letter === " " ? " " : letter}</span>
      ))}
    </span>
  );
}

/** The display face's proportions, or null until it has loaded. */
export function useLetterMetrics(sample: RefObject<HTMLElement | null>) {
  const [metrics, setMetrics] = useState<LetterMetrics | null>(null);
  useEffect(() => {
    let gone = false;
    if (sample.current) {
      void loadMetrics(sample.current).then((found) => {
        if (!gone) setMetrics(found);
      });
    }
    return () => {
      gone = true;
    };
  }, [sample]);
  return metrics;
}

/** Runs `place` after every render that changes it, and again when the window is resized. */
export function usePlacement(place: () => void) {
  useLayoutEffect(() => {
    place();
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [place]);
}

/** Always the same height, cut as wide as the page allows. */
export function BigName({ name }: { name: string }) {
  const word = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(word);
  const place = useCallback(() => {
    const box = word.current?.parentElement;
    if (!metrics || !word.current || !box) return;
    const size = box.clientHeight / (metrics.cap + 0.02);
    fitLineAt(word.current, box.clientWidth, size);
    word.current.style.top = `${size * (0.01 - metrics.lead)}px`;
  }, [metrics]);
  usePlacement(place);

  return (
    <div className="ms-word" aria-hidden="true" data-waiting={!metrics || undefined}>
      <Stretched ref={word} text={name} />
    </div>
  );
}
