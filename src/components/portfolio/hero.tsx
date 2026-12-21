"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { contact } from "@/lib/contact";
import { DUNE_BOX, ridges } from "@/lib/dunes";
import { projectById, projectLogo } from "@/lib/projects";
import { JumpLink, jumpToSection } from "./jump-link";

/** A few precise stars on a 1440 × 900 sky; `tw` ones breathe slowly. */
const stars: { x: number; y: number; r: number; tw?: boolean }[] = [
  { x: 118, y: 34, r: 1.3, tw: true },
  { x: 342, y: 22, r: 1 },
  { x: 566, y: 30, r: 1.4, tw: true },
  { x: 704, y: 18, r: 1 },
  { x: 858, y: 36, r: 1.2 },
  { x: 1012, y: 26, r: 1.1, tw: true },
  { x: 1196, y: 40, r: 1.4 },
  { x: 1368, y: 24, r: 1 },
  { x: 1330, y: 188, r: 1.2 },
  { x: 1064, y: 232, r: 1.3, tw: true },
  { x: 812, y: 300, r: 1 },
  { x: 1240, y: 330, r: 1 },
  { x: 420, y: 318, r: 1.1, tw: true },
  { x: 236, y: 344, r: 1 },
];

/** Four-pointed stars, the brighter ones. */
const glints: { x: number; y: number; big?: boolean }[] = [
  { x: 1150, y: 150, big: true },
  { x: 640, y: 322 },
];

/**
 * The opening: the name in a night sky and six dunes below, one per product.
 * Pointing at a dune, or picking a name, lifts that dune in the product's own
 * colour and says what the product is; the caption goes to its chapter.
 */
export function Hero() {
  const [on, setOn] = useState(0);
  const intent = useRef<number | undefined>(undefined);
  /** Whether the name being pressed by a finger was already the chosen one. */
  const pressed = useRef<{ touch: boolean; wasOn: boolean }>({ touch: false, wasOn: false });
  const ridge = ridges[on];

  // A mouse picks a dune by resting on it, not by passing over it on the way
  // up to the caption, which lies across the farther dunes.
  function rest(index: number) {
    window.clearTimeout(intent.current);
    intent.current = window.setTimeout(() => setOn(index), 110);
  }
  function pass() {
    window.clearTimeout(intent.current);
  }
  useEffect(() => pass, []);
  const project = projectById[ridge.id];

  return (
    <section id="home" className="vb-open" aria-labelledby="hero-title">
      <svg
        className="vb-open-stars"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        focusable="false"
      >
        {stars.map((star) => (
          <circle
            key={`${star.x}-${star.y}`}
            cx={star.x}
            cy={star.y}
            r={star.r}
            data-tw={star.tw ? "" : undefined}
            data-low={star.y >= 280 ? "" : undefined}
            data-high={star.y < 60 ? "" : undefined}
          />
        ))}
        {glints.map((glint) => (
          <path
            key={`${glint.x}-${glint.y}`}
            transform={`translate(${glint.x} ${glint.y})`}
            data-low={glint.y >= 280 ? "" : undefined}
            d={
              glint.big
                ? "M0-7 L1.3-1.3 L7 0 L1.3 1.3 L0 7 L-1.3 1.3 L-7 0 L-1.3-1.3Z"
                : "M0-5 L1-1 L5 0 L1 1 L0 5 L-1 1 L-5 0 L-1-1Z"
            }
          />
        ))}
      </svg>

      <div className="vb-open-text">
        <h1 id="hero-title" className="vb-open-name" data-rise="1">
          <span>Mohammed</span> <span>Bin&nbsp;Shamlan</span>
        </h1>
        <p className="vb-open-role" data-rise="2">
          Software engineer building AI products
        </p>
        <ul className="vb-open-statuses" data-rise="2">
          <li>{contact.status}</li>
          <li>{contact.now}</li>
        </ul>
        <div className="vb-open-actions" data-rise="3">
          <JumpLink to="work" className="vb-btn vb-open-go">
            See my work
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true" focusable="false">
              <path d="M10 4v12m-5-5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </JumpLink>
        </div>
        <svg className="vb-open-moon" viewBox="0 0 56 52" aria-hidden="true" focusable="false">
          <path d="M28 4 A22 22 0 0 0 28 48 A24 24 0 0 1 28 4Z" />
        </svg>
      </div>

      <div className="vb-open-land">
        {/* First in the page order, so the keyboard picks a product and the caption that opens it comes next. */}
        <ul className="vb-open-picks" aria-label="My six products">
          {ridges.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                className="vb-open-pick"
                aria-pressed={index === on}
                onPointerDown={(event) => {
                  pressed.current = { touch: event.pointerType !== "mouse", wasOn: index === on };
                }}
                onClick={(event) => {
                  // Enter, Space or a mouse click opens the chapter: focus or hover has
                  // already picked it. A finger picks first and opens on the second tap.
                  const byKeyboard = event.detail === 0;
                  if (!byKeyboard && pressed.current.touch && !pressed.current.wasOn) setOn(index);
                  else jumpToSection(item.id);
                }}
                onFocus={() => setOn(index)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") {
                    pass();
                    setOn(index);
                  }
                }}
              >
                {projectById[item.id].name}
              </button>
            </li>
          ))}
        </ul>

        <div className="vb-open-dunes">
          <div
            className="vb-open-art"
            data-side={ridge.side}
            style={{ "--x": `${ridge.crest.x}%`, "--y": `${ridge.crest.y}%` } as CSSProperties}
          >
          <svg
            viewBox={`0 0 ${DUNE_BOX.width} ${DUNE_BOX.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            {/* Farthest first, so the nearest dune is drawn over the rest. */}
            {ridges
              .map((item, index) => ({ item, index }))
              .reverse()
              .map(({ item, index }) => (
                <g
                  key={item.id}
                  className="vb-open-ridge"
                  data-depth={index + 1}
                  data-on={index === on ? "true" : undefined}
                  style={{ "--tint": item.tint } as CSSProperties}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") rest(index);
                  }}
                  onPointerLeave={pass}
                  onClick={() => {
                    pass();
                    // A mouse has already picked it by resting; a finger picks first, then opens.
                    if (index === on) jumpToSection(item.id);
                    else setOn(index);
                  }}
                >
                  <path className="vb-open-ridge-body" d={item.body} vectorEffect="non-scaling-stroke" />
                  <path className="vb-open-ridge-lee" d={item.lee} />
                </g>
              ))}
          </svg>
          <span className="vb-open-pin" aria-hidden="true" />
          <span className="vb-open-cap-hold" onPointerEnter={pass}>
          <JumpLink to={ridge.id} className="vb-open-cap">
            {/* Keyed, so the caption fades in again for each product. */}
            <span className="vb-open-cap-in" key={ridge.id}>
              <Image src={projectLogo(ridge.id)} alt="" width={40} height={40} />
              <span className="vb-open-cap-text">
                <strong>
                  {project.name}
                  {project.arabic ? <span lang="ar">{project.arabic}</span> : null}
                </strong>
                <span className="vb-open-cap-line">{project.tagline}</span>
              </span>
            </span>
          </JumpLink>
          </span>
          </div>
          <p className="vb-sr" aria-live="polite">
            {project.name}: {project.tagline}
          </p>
        </div>

      </div>
    </section>
  );
}
