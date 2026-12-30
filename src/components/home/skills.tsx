"use client";

import { useRef, useState, type PointerEvent } from "react";
import { skills } from "@/lib/skills";
import { useInView } from "@/lib/use-in-view";
import { Picture } from "./picture";
import { Tops } from "./tops";

const NONE = -1;
// Phones take the smaller copy: the words on the books stay sharp in it.
const sizes = "(max-width: 760px) 75vw, 600px";
const isMouse = (event: { pointerType: string }) => event.pointerType === "mouse";

/** A stack of six books, one for each skill. Pointing at a book, or tapping it, pulls it out. */
export function Skills() {
  const [out, setOut] = useState(NONE);
  const section = useRef<HTMLElement>(null);
  // The pulled-out pictures load only when the stack is about to be seen.
  const near = useInView(section, { margin: "60%" });
  const [loading, setLoading] = useState(false);
  if (near && !loading) setLoading(true);

  function bookAt(event: { currentTarget: Element; clientY: number }) {
    const box = event.currentTarget.getBoundingClientRect();
    const y = (event.clientY - box.top) / box.height;
    return skills.findIndex(({ spine: [top, bottom] }) => y >= top && y <= bottom);
  }

  const putBack = (event: PointerEvent) => isMouse(event) && setOut(NONE);
  const tap = (i: number) => setOut((was) => (was === i ? NONE : i));

  return (
    <section ref={section} className="ms-skills" id="skills">
      <Tops title="Skills" fact="six books" hint="pull one out" />
      <div className="ms-shelf">
        {/* The list beside it does the same job for the keyboard. */}
        <div
          className="ms-stack"
          onPointerMove={(event) => isMouse(event) && setOut(bookAt(event))}
          onPointerLeave={putBack}
          onPointerUp={(event) => !isMouse(event) && tap(bookAt(event))}
        >
          <Picture
            name="books-0"
            sizes={sizes}
            alt="A stack of six books, one for each skill"
            className={out === NONE || !loading ? "ms-on" : undefined}
            lazy
          />
          {loading &&
            skills.map(({ pulled }, i) => (
              <Picture key={pulled} name={pulled} sizes={sizes} className={i === out ? "ms-on" : undefined} />
            ))}
        </div>
        <ul onPointerLeave={putBack}>
          {skills.map(({ name, tools }, i) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={i === out}
                onPointerEnter={(event) => isMouse(event) && setOut(i)}
                onClick={(event) => {
                  // Pointing already pulled it out, so a mouse click must not put it back.
                  if (event.detail && window.matchMedia("(hover: hover)").matches) setOut(i);
                  else tap(i);
                }}
              >
                <b>{name}</b>
                <span>{tools}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
