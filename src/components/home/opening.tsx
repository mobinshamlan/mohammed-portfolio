"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import { frames } from "@/lib/opening";
import { cropRatio, cropStyle } from "@/lib/pictures";
import { fitLine } from "@/lib/stretch";
import { useHydrated } from "@/lib/use-hydrated";
import { useInView } from "@/lib/use-in-view";
import { usePhone } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";
import { useReel } from "./use-reel";

/** The first screen: one picture at a time on white, between the two halves of his name. */
export function Opening() {
  const cover = useRef<HTMLElement>(null);
  const top = useRef<HTMLSpanElement>(null);
  const bottom = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(top);
  const phone = usePhone();
  const hydrated = useHydrated();
  const seen = useInView(cover, { threshold: 0.35 });
  const reel = useReel(seen);
  const frame = frames[reel.at];

  const place = useCallback(() => {
    if (!metrics || !cover.current || !top.current || !bottom.current) return;
    const edge = phone ? 12 : 22;
    const width = cover.current.clientWidth - edge * 2;
    const cut = (t: number) => (phone ? 0.16 + t * 0.4 : 0.2 + t * 0.8);
    const above = fitLine(top.current, width, cut(frame.first));
    const below = fitLine(bottom.current, width, cut(frame.last));
    top.current.style.left = bottom.current.style.left = `${edge}px`;
    top.current.style.top = `${edge - above * metrics.lead}px`;
    bottom.current.style.top = `${cover.current.clientHeight - edge - below * (metrics.cap + metrics.lead)}px`;
  }, [metrics, phone, frame]);
  usePlacement(place);

  return (
    <header
      ref={cover}
      id="home"
      className="ms-cover"
      data-quiet={reel.quiet || !metrics || undefined}
      data-lit={reel.flood ? "" : undefined}
      style={reel.flood ? ({ "--studio": reel.flood } as CSSProperties) : undefined}
    >
      <h1 className="ms-sr">Mohammed Bin Shamlan, software engineer in Riyadh building AI products</h1>
      <Stretched ref={top} text="Mohammed" />
      <Stretched ref={bottom} text="Bin Shamlan" />
      <p className="ms-hushed ms-hushed-top" aria-hidden="true">
        Mohammed
      </p>
      <p className="ms-hushed ms-hushed-bottom" aria-hidden="true">
        Bin Shamlan
      </p>
      <div className="ms-reel">
        <p className="ms-cap">
          <span>
            {frame.words[0]}
            <br />
            {frame.words[1]}
          </span>
        </p>
        <button
          type="button"
          className="ms-pic"
          aria-label="Next picture"
          onClick={reel.next}
          style={{ "--a": Math.max(0.58, cropRatio(frame.picture, reel.crop)).toFixed(3) } as CSSProperties}
        >
          {/* The first picture comes with the page; the rest follow, so the opening shows at once. */}
          {(hydrated ? frames : frames.slice(0, 1)).map(({ picture }, i) => (
            <Picture
              key={picture}
              name={picture}
              sizes="(max-width: 760px) 210px, 30vw"
              priority={i === 0}
              className={i === reel.at ? "ms-on" : undefined}
              style={i === reel.at ? cropStyle(reel.crop) : undefined}
              onReady={() => reel.onReady(i)}
            />
          ))}
        </button>
        <div className="ms-go">
          <button type="button" className="ms-shoe" onClick={reel.next}>
            Next
          </button>
          <button type="button" className="ms-plain" onClick={reel.toggle}>
            {reel.playing ? "Stop" : "Play"}
          </button>
        </div>
      </div>
    </header>
  );
}
