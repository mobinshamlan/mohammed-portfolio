import type { CSSProperties } from "react";
import { artists } from "@/lib/music";

/** The artists he listens to, running past in one line. The second copy closes the loop. */
export function Music() {
  return (
    <section className="ms-tape" aria-label="Music I listen to">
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
