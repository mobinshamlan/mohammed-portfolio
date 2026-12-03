import type { CSSProperties } from "react";

/*
 * Nasser's own world behind his chapter: the row of uneven piano keys from
 * his site, standing along the foot of the black field and drifting slowly up
 * and down. Kept faint so the copy above leads; one key is his blue and one is
 * the soft orange. Reduced motion: the keys stand still.
 */

/** [width in %, height in rem, tone]. Uneven on purpose, like keys drawn by hand. */
const KEYS: [number, number, "white" | "black" | "blue" | "orange"][] = [
  [3.6, 9, "white"], [2.4, 12, "black"], [4.2, 7.5, "white"], [3.1, 10.5, "white"],
  [2.2, 13, "black"], [3.8, 8.5, "white"], [2.6, 11, "black"], [4.4, 9.5, "white"],
  [3.0, 12.5, "blue"], [2.3, 8, "black"], [3.9, 10, "white"], [2.8, 13.5, "black"],
  [3.4, 7, "white"], [4.1, 11.5, "white"], [2.5, 9, "black"], [3.6, 12, "white"],
  [2.2, 8.5, "black"], [4.0, 10.5, "white"], [3.2, 13, "orange"], [2.6, 9.5, "black"],
  [3.8, 11, "white"], [2.4, 7.5, "black"], [4.3, 12.5, "white"], [3.0, 9, "white"],
  [2.5, 11.5, "black"], [3.7, 8, "white"], [2.8, 12, "black"], [4.0, 10, "white"],
  [3.3, 13, "white"], [2.4, 9.5, "black"],
];

export function NasserScene() {
  return (
    <div className="ns">
      <div className="ns-keys">
        {KEYS.map(([width, height, tone], index) => (
          <span
            key={index}
            className="ns-key"
            data-tone={tone}
            style={
              {
                "--w": `${width}%`,
                "--h": `${height}rem`,
                // Each key keeps its own slow breath, so the row never moves as one.
                "--dur": `${7 + ((index * 37) % 50) / 10}s`,
                "--delay": `${-((index * 53) % 70) / 10}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
