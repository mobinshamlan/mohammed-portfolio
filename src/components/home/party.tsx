"use client";

import { useCallback, useRef, useState, type CSSProperties } from "react";
import type { PictureName } from "@/lib/pictures";
import { projectById } from "@/lib/projects";
import { fitLine } from "@/lib/stretch";
import { usePhone } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";
import { Tops } from "./tops";

type Step = {
  words: [string, string];
  picture: PictureName;
  /** Whether the phone in the story gets the address. */
  shown?: boolean;
  next: { label: string; to: StepName };
  other?: { label: string; to: StepName };
};

type StepName = "asks" | "no" | "early" | "time" | "stranger";

/** What the app does when the host asks for approval and a reveal two hours before: only a guest who is going gets the address, and only once the host's hour has come. */
const steps: Record<StepName, Step> = {
  asks: {
    words: ["Sara asks to come", "to your party"],
    picture: "look-gthrz",
    next: { label: "Approve", to: "early" },
    other: { label: "Decline", to: "no" },
  },
  no: {
    words: ["Sara is not going,", "so she gets no address"],
    picture: "turn-gthrz-3",
    next: { label: "Start again", to: "asks" },
  },
  early: {
    words: ["Sara is going, but", "it's three days early"],
    picture: "turn-gthrz-1",
    next: { label: "Skip to 8 PM", to: "time" },
  },
  time: {
    words: ["Two hours before,", "Sara gets the address"],
    picture: "turn-gthrz-2",
    shown: true,
    next: { label: "See a stranger", to: "stranger" },
    other: { label: "Start again", to: "asks" },
  },
  stranger: {
    words: ["A stranger looks too,", "and gets no address"],
    picture: "turn-gthrz-3",
    next: { label: "Back to Sara", to: "time" },
  },
};

const pictures = [...new Set(Object.values(steps).map(({ picture }) => picture))];

/** The app's one idea, to try: a giant address behind mirror tiles, until the host's rules let a guest see it. */
export function Party() {
  const stage = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLSpanElement>(null);
  const area = useRef<HTMLSpanElement>(null);
  const metrics = useLetterMetrics(street);
  const phone = usePhone();
  const [name, setName] = useState<StepName>("asks");
  const step = steps[name];

  const place = useCallback(() => {
    if (!metrics || !stage.current || !street.current || !area.current) return;
    const { clientWidth, clientHeight } = stage.current;
    fitLine(street.current, clientWidth, phone ? 0.05 : 0.45);
    const above = parseFloat(street.current.style.fontSize);
    const below = fitLine(area.current, clientWidth, phone ? 0.15 : 0.6);
    street.current.style.top = `${-above * metrics.lead}px`;
    area.current.style.top = `${clientHeight - below * (metrics.cap + metrics.lead)}px`;
    stage.current.style.setProperty("--cap", `${metrics.cap}em`);
    stage.current.style.setProperty("--lead", `${metrics.lead}em`);
  }, [metrics, phone]);
  usePlacement(place);

  return (
    <section
      className="gz-party"
      id="try"
      data-lit={step.shown ? "" : undefined}
      style={step.shown ? ({ "--studio": projectById.gthrz.colour } as CSSProperties) : undefined}
    >
      <Tops title="The address" fact="made-up party" hint="you’re the host" />
      <div ref={stage} className="gz-stage" data-waiting={!metrics || undefined} data-hidden={step.shown ? undefined : ""}>
        <Stretched ref={street} text="18 Sample St" />
        <Stretched ref={area} text="Al-Yasmin" />
        <div className="ms-reel">
          <p className="ms-cap" aria-live="polite">
            <span>
              {step.words[0]}
              <br />
              {step.words[1]}
            </span>
            <span className="ms-sr">
              {step.shown ? ". The address is 18 Sample St, Al-Yasmin." : ". The address is hidden."}
            </span>
          </p>
          <div className="ms-pic" style={{ "--a": 0.75 } as CSSProperties}>
            {pictures.map((picture) => (
              <Picture
                key={picture}
                name={picture}
                sizes="(max-width: 760px) 210px, 18vw"
                className={picture === step.picture ? "ms-on" : undefined}
              />
            ))}
          </div>
          <div className="ms-go">
            <button type="button" className="ms-shoe" onClick={() => setName(step.next.to)}>
              {step.next.label}
            </button>
            {step.other && (
              <button type="button" className="ms-plain" onClick={() => setName(step.other!.to)}>
                {step.other.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
