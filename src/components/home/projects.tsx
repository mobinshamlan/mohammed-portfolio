"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import type { PictureName } from "@/lib/pictures";
import { projects, type Project } from "@/lib/projects";
import { fitLineAt } from "@/lib/stretch";
import { usePhone, useStill } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";
import { Tops } from "./tops";

/** The object from the left edge of the picture to the right: two turned views, the front, one more. */
const FRONT = 2;
const turned = (id: Project["id"]) =>
  ([1, 2, undefined, 3] as const).map((n) => (n ? (`turn-${id}-${n}` as PictureName) : null));

/** Six pictures, one size, far apart. Tapping one opens its story under that row; tapping again closes it. */
export function Projects() {
  const [open, setOpen] = useState(-1);
  const [touched, setTouched] = useState(false);
  const phone = usePhone();
  const still = useStill();
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const story = useRef<HTMLDivElement>(null);

  const columns = phone ? 2 : 3;
  const rowEnd = open < 0 ? -1 : Math.min(projects.length, open - (open % columns) + columns) - 1;

  // Links such as /#naqah open that project.
  useEffect(() => {
    const follow = () => {
      const i = projects.findIndex(({ id }) => `#${id}` === window.location.hash);
      if (i < 0) return;
      setOpen(i);
      requestAnimationFrame(() => cards.current[i]?.scrollIntoView({ behavior: "instant" }));
    };
    const frame = requestAnimationFrame(follow);
    window.addEventListener("hashchange", follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", follow);
    };
  }, []);

  function toggle(i: number) {
    const card = cards.current[i];
    if (!card) return;
    // The tapped picture stays under the finger, even when a story above it closes.
    const top = card.getBoundingClientRect().top;
    flushSync(() => setOpen(i === open ? -1 : i));
    window.scrollBy({ top: card.getBoundingClientRect().top - top, behavior: "instant" });
    if (story.current && story.current.getBoundingClientRect().top > window.innerHeight * 0.6) {
      // A story taller than the screen starts at its name; centred, the name would hide under the bar.
      const tall = story.current.offsetHeight > window.innerHeight - 120;
      story.current.scrollIntoView({ block: tall ? "start" : "center", behavior: still ? "instant" : "smooth" });
    }
  }

  return (
    <section className="ms-work" id="work" aria-label="Projects">
      <Tops title="Projects" fact="2026" hint="tap one" />
      <div className="ms-six" onPointerEnter={(event) => event.pointerType === "mouse" && setTouched(true)}>
        {projects.flatMap((project, i) => [
          <button
            key={project.id}
            id={project.id}
            type="button"
            ref={(node) => {
              cards.current[i] = node;
            }}
            aria-expanded={i === open}
            aria-controls={i === open ? "story" : undefined}
            onClick={() => toggle(i)}
          >
            <span className="ms-six-name">
              {project.name}
              <small>{project.month}</small>
            </span>
            <TurningPicture id={project.id} turns={touched} />
          </button>,
          i === rowEnd ? <Story key="story" ref={story} project={projects[open]} /> : null,
        ])}
      </div>
    </section>
  );
}

/** Still, until the mouse is on it: then the object turns with it, in hard cuts. */
function TurningPicture({ id, turns }: { id: Project["id"]; turns: boolean }) {
  const [view, setView] = useState(FRONT);

  function turn(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    setView(Math.max(0, Math.min(3, Math.floor(((event.clientX - box.left) / box.width) * 4))));
  }

  return (
    <span className="ms-turn" onPointerMove={turn} onPointerLeave={() => setView(FRONT)}>
      <Picture name={`look-${id}`} sizes="(max-width: 760px) 36vw, 16vw" lazy />
      {turns &&
        turned(id).map(
          (name, i) =>
            name && (
              <Picture key={name} name={name} sizes="16vw" className={i === view ? "ms-turned ms-on" : "ms-turned"} />
            ),
        )}
    </span>
  );
}

function Story({ project, ref }: { project: Project; ref: React.Ref<HTMLDivElement> }) {
  const answers = [
    ["The problem", project.problem],
    ["What it does", project.does],
    ["My part", project.part],
    ["Made with", `${project.madeWith}. ${project.dates}.`],
  ].filter(([, text]) => text);

  return (
    <div ref={ref} className="ms-story" id="story" style={{ "--studio": project.colour } as CSSProperties}>
      <BigName key={project.id} name={project.name} />
      <div className="ms-about" aria-live="polite">
        <div>
          <h3>{project.tagline}</h3>
          <p className="ms-about-links">
            {project.links.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noopener">
                {label}
                <span className="ms-sr"> (opens in a new tab)</span>
              </a>
            ))}
          </p>
        </div>
        <dl>
          {answers.map(([question, text]) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/** Always the same height, cut as wide as the page allows. */
function BigName({ name }: { name: string }) {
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
