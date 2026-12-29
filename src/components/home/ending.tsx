"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { contact } from "@/lib/contact";
import type { PictureName } from "@/lib/pictures";
import { between, shuffle } from "@/lib/random";
import { fitLine, swellLine } from "@/lib/stretch";
import { usePhone, useStill } from "@/lib/use-media";
import { Picture } from "./picture";
import { Stretched, useLetterMetrics, usePlacement } from "./stretched";

/** Things he made or comes from. None of his photos. */
const things: PictureName[] = [
  "close-gthrz",
  "shemagh",
  "close-kashta",
  "phonebox",
  "close-naqah",
  "close-nasser",
  "look-amanah",
  "look-tammeni",
];

const MOST = 7;
const STAY_MS = 2600;
/** How far the pointer travels between two pictures, in px. */
const STEP = 95;

type Drop = { key: number; name: PictureName; style: CSSProperties };

/** The last line: its letters swell under the mouse, and pictures land where it goes. */
export function Ending() {
  const zone = useRef<HTMLElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const metrics = useLetterMetrics(line);
  const phone = usePhone();
  const still = useStill();
  const [drops, setDrops] = useState<Drop[]>([]);
  const last = useRef({ x: -999, y: -999, count: 0, order: [] as PictureName[] });
  const frame = useRef(0);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const place = useCallback(() => {
    if (!metrics || !line.current || !big.current) return;
    const size = fitLine(line.current, big.current.clientWidth, phone ? 0.2 : 0.5);
    line.current.style.top = `${-size * metrics.lead}px`;
    big.current.style.height = `${size * metrics.cap}px`;
  }, [metrics, phone]);
  usePlacement(place);

  useEffect(() => {
    const running = timers.current;
    return () => {
      cancelAnimationFrame(frame.current);
      running.forEach(clearTimeout);
    };
  }, []);

  function swell(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (!line.current) return;
      const box = line.current.getBoundingClientRect();
      const near = Math.abs(clientY - box.top - box.height / 2) < box.height * 0.75;
      swellLine(line.current, near ? clientX : undefined);
    });
  }

  function drop({ clientX: x, clientY: y }: PointerEvent) {
    const was = last.current;
    if (!zone.current || !links.current || Math.hypot(x - was.x, y - was.y) < STEP) return;
    if (!was.order.length) was.order = shuffle(things);
    const name = was.order.shift()!;
    was.order.push(name);
    Object.assign(was, { x, y, count: was.count + 1 });

    const share = 6 + Math.random() ** 2 * 8;
    const height = Math.min(220, Math.max(76, (share * window.innerWidth) / 100)) / 0.75;
    // Never over the links.
    const floor = links.current.getBoundingClientRect().top + 14 - height / 2;
    const box = zone.current.getBoundingClientRect();
    const key = was.count;
    const style = {
      left: x - box.left,
      top: Math.min(y, floor) - box.top,
      "--r": `${Math.round(between(-9, 9))}deg`,
      "--dw": `${share.toFixed(1)}vw`,
    } as CSSProperties;
    setDrops((all) => [...all, { key, name, style }].slice(-MOST));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setDrops((all) => all.filter((other) => other.key !== key));
    }, STAY_MS);
    timers.current.add(timer);
  }

  return (
    <section
      ref={zone}
      className="ms-open"
      id="contact"
      onPointerMove={(event) => {
        if (still) return;
        swell(event);
        drop(event);
      }}
      onPointerLeave={() => {
        cancelAnimationFrame(frame.current);
        if (line.current) swellLine(line.current);
      }}
    >
      <div ref={big} className="ms-big" data-waiting={!metrics || undefined}>
        <h2 className="ms-sr">Open to work</h2>
        <Stretched ref={line} text="Open to work" />
      </div>
      <div ref={links} className="ms-acts">
        <a className="ms-shoe" href={`mailto:${contact.email}`}>
          Email me
        </a>
        <a href={contact.github}>GitHub</a>
        <a href={contact.linkedin}>LinkedIn</a>
        <a href={contact.cv} target="_blank" rel="noopener">
          CV<span className="ms-sr"> (PDF, opens in a new tab)</span>
        </a>
      </div>
      {drops.map(({ key, name, style }) => (
        <Picture key={key} name={name} sizes="220px" className="ms-drop" style={style} />
      ))}
    </section>
  );
}
