import type { CSSProperties } from "react";

/*
 * Nasser's own world behind his chapter: a piano lying at the foot of the
 * black field, seen from above in perspective, its far end fading into the
 * dark. Coloured like the keys on his site: soft greys, with one blue key and
 * one warm orange one. A short phrase plays on a slow loop: a few keys press
 * down and catch a soft light, one after another.
 * Reduced motion: the keys stay still.
 */

const OCTAVES = 3;
const WHITES = OCTAVES * 7;

/** In each octave, a black key sits after these white keys (C D _ F G A _). */
const BLACK_AFTER = [0, 1, 3, 4, 5];

/** The phrase: [white or black, key index, when it plays in the loop, in seconds]. */
const PHRASE: ["w" | "b", number, number][] = [
  ["w", 7, 0],
  ["w", 9, 0.6],
  ["b", 6, 1.2],
  ["w", 11, 1.8],
  ["w", 9, 3],
  ["w", 14, 4.2],
  ["b", 8, 4.8],
  ["w", 12, 5.4],
  ["w", 10, 6.6],
];

const LOOP = 9;

/** His site's two coloured keys. */
const TONES: Record<number, "blue" | "orange"> = { 8: "blue", 13: "orange" };

function played(kind: "w" | "b", index: number) {
  const note = PHRASE.find(([k, i]) => k === kind && i === index);
  return note ? ({ "--at": `${note[2] - LOOP}s`, "--loop": `${LOOP}s` } as CSSProperties) : undefined;
}

const blacks = Array.from({ length: OCTAVES }, (_, octave) =>
  BLACK_AFTER.map((after) => octave * 7 + after),
).flat();

export function NasserScene() {
  return (
    <div className="ns">
      <div className="ns-stage">
        <div className="ns-board">
          {Array.from({ length: WHITES }, (_, index) => {
            const style = played("w", index);
            return (
              <span
                key={`w${index}`}
                className="ns-white"
                data-tone={TONES[index]}
                data-plays={style ? "" : undefined}
                style={style}
              />
            );
          })}
          {blacks.map((after, index) => {
            const style = played("b", index);
            return (
              <span
                key={`b${index}`}
                className="ns-black"
                data-plays={style ? "" : undefined}
                style={{ "--at-key": (after + 1) / WHITES, ...style } as CSSProperties}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
