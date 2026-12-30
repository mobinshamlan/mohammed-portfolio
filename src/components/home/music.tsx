"use client";

import type { CSSProperties } from "react";
import { artists } from "@/lib/music";
import { useStill } from "@/lib/use-media";

/** The artists he listens to, running past in one line. The second copy closes the loop. */
export function Music() {
  // With less motion the line stands still and scrolls by hand, so the keyboard has to reach it.
  const still = useStill();
  return (
    <section className="ms-tape" aria-label="Music I listen to" tabIndex={still ? 0 : undefined}>
      <p>
        what I<br />
        listen to
      </p>
      <div>
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined}>
            {artists.map(({ name, stretch }) => (
              <li key={name} style={{ "--s": `${stretch}%` } as CSSProperties}>
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
