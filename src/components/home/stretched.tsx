"use client";

import { useEffect, useLayoutEffect, useState, type Ref, type RefObject } from "react";
import { loadMetrics, type LetterMetrics } from "@/lib/stretch";

/** A giant word, one box per letter so each can be cut to its own width. */
export function Stretched({ text, ref }: { text: string; ref: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className="ms-fit" aria-hidden="true">
      {[...text].map((letter, i) => (
        <span key={i}>{letter === " " ? " " : letter}</span>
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
