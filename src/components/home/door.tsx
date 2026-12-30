"use client";

import { useRef, useState } from "react";
import { cropStyle, type PictureName } from "@/lib/pictures";
import { shuffle } from "@/lib/random";
import { useInView } from "@/lib/use-in-view";
import { useStill } from "@/lib/use-media";
import { Picture } from "./picture";
import { useLandings, type LandingRules } from "./use-landings";

const words = [
  "software engineer",
  "ai products",
  "voice agents",
  "arabic and english",
  "london",
  "queen mary",
  "tuwaiq academy",
  "music",
  "photography",
  "riyadh",
];

const him: PictureName[] = ["night", "bridge", "lights"];
const things: PictureName[] = [
  "close-naqah",
  "close-kashta",
  "close-gthrz",
  "close-nasser",
  "shemagh",
  "look-amanah",
  "look-tammeni",
];

const rules: LandingRules = {
  // One of him, then two things he made or comes from, so he is never the only thing there.
  deal() {
    const mixed = shuffle(things);
    return shuffle(him).flatMap((photo, i) => [photo, ...mixed.slice(i * 2, i * 2 + 2)]);
  },
  alone: new Set(him),
  most: (phone) => (phone ? 2 : 3),
  size: (phone) => (phone ? [0.24, 0.44] : [0.09, 0.2]),
  // Beside the words on a computer, above and below them on a phone.
  areas: (phone) =>
    phone
      ? [[0.03, 0.97, 0.02, 0.335], [0.03, 0.82, 0.665, 0.98]]
      : [[0.02, 0.37, 0.04, 0.96], [0.63, 0.98, 0.04, 0.88]],
};

/** The words stay on the door; pictures land around them. */
export function Door() {
  const box = useRef<HTMLElement>(null);
  const still = useStill();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !still;
  const near = useInView(box, { margin: "60%" });
  const [loading, setLoading] = useState(false);
  if (near && !loading) setLoading(true);
  const seen = useInView(box, { threshold: 0.2 });
  const { landed, onReady } = useLandings(box, rules, playing && seen);

  return (
    <section ref={box} className="ms-door" aria-label="About me">
      <Picture name="door" sizes="100vw" className="ms-door-base" lazy />
      <div className="ms-cards" aria-hidden="true">
        {loading &&
          [...him, ...things].map((name) => {
            const place = landed.find((picture) => picture.name === name);
            return (
              <div
                key={name}
                className={place ? "ms-card ms-on" : "ms-card"}
                style={
                  place && {
                    left: `${place.x * 100}%`,
                    top: `${place.y * 100}%`,
                    width: `${place.w * 100}%`,
                    height: `${place.h * 100}%`,
                    zIndex: place.order,
                  }
                }
              >
                <Picture
                  name={name}
                  sizes="(max-width: 760px) 210px, 24vw"
                  style={place && cropStyle(place.crop)}
                  onReady={() => onReady(name)}
                />
              </div>
            );
          })}
      </div>
      <ul>
        {words.map((word) => (
          <li key={word}>{word}</li>
        ))}
      </ul>
      <button type="button" onClick={() => setChoice(!playing)}>
        {playing ? "Stop" : "Play"}
        <span className="ms-sr"> the pictures on the door</span>
      </button>
    </section>
  );
}
