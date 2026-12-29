"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cropRatio, cropsOf, type Crop, type PictureName } from "@/lib/pictures";
import { between, pick } from "@/lib/random";
import { PHONE } from "@/lib/use-media";

/** Left, right, top and bottom of an allowed area, in parts of the box. */
export type Area = readonly [number, number, number, number];

export type Landed = { name: PictureName; crop: Crop; x: number; y: number; w: number; h: number; order: number };

export type LandingRules = {
  /** Where pictures may land; one area is picked each time. */
  areas: (phone: boolean) => readonly Area[];
  /** Smallest and largest width, in parts of the box. */
  size: (phone: boolean) => readonly [number, number];
  most: (phone: boolean) => number;
  /** A fresh round of pictures, last one first. */
  deal: () => PictureName[];
  /** Two of these are never on screen together. */
  alone: ReadonlySet<PictureName>;
};

function overlap(a: Omit<Landed, "name" | "crop" | "order">, b: Landed) {
  const across = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const down = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return (across * down) / Math.min(a.w * a.h, b.w * b.h);
}

/**
 * Pictures that land by themselves: a new one every moment, never the same,
 * in a random place and size, at a random speed. The oldest leaves when the
 * box is full.
 */
export function useLandings(box: RefObject<HTMLElement | null>, rules: LandingRules, running: boolean) {
  const [landed, setLanded] = useState<Landed[]>([]);
  const up = useRef<Landed[]>([]);
  const deck = useRef<PictureName[]>([]);
  const ready = useRef(new Set<PictureName>());
  const order = useRef(0);
  const started = useRef(false);

  const land = useCallback(() => {
    if (!box.current?.clientWidth || !ready.current.size) return;
    if (!deck.current.length) deck.current = rules.deal();
    const name = deck.current.pop();
    if (!name || !ready.current.has(name)) return;

    const phone = window.matchMedia(PHONE).matches;
    const { clientWidth: width, clientHeight: height } = box.current;
    const crop = pick(cropsOf(name));
    const ratio = cropRatio(name, crop);
    const rest = up.current.filter((other) => other.name !== name);
    const kept = rest.slice(Math.max(0, rest.length - rules.most(phone) + 1));
    if (rules.alone.has(name) && kept.some((other) => rules.alone.has(other.name))) return;

    // Try some places and keep the one that covers the others least.
    let best: Landed | undefined;
    let least = Infinity;
    for (let i = 0; i < 60; i++) {
      const [left, right, top, bottom] = pick(rules.areas(phone));
      const [low, high] = rules.size(phone);
      const w = Math.min(right - left, (low + (high - low) * Math.random() ** 1.5) * Math.sqrt(ratio / 0.75));
      const h = (w * width) / ratio / height;
      if (h > bottom - top) continue;
      const spot = { x: between(left, right - w), y: between(top, bottom - h), w, h };
      const covered = Math.max(0, ...kept.map((other) => overlap(spot, other)));
      if (covered < least) {
        least = covered;
        best = { name, crop, ...spot, order: 0 };
      }
      if (covered < 0.12) break;
    }
    if (!best) return;
    best.order = ++order.current;
    up.current = [...kept, best];
    setLanded(up.current);
  }, [box, rules]);

  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      timer = setTimeout(() => {
        land();
        tick();
      }, between(150, 380));
    };
    tick();
    return () => clearTimeout(timer);
  }, [running, land]);

  // A new window size makes every place wrong, so start over.
  useEffect(() => {
    let width = window.innerWidth;
    const onResize = () => {
      // Phones resize the window when their address bar hides; that changes nothing here.
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      up.current = [];
      setLanded([]);
      if (!running) for (let i = 0; i < 3; i++) land();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [running, land]);

  return {
    landed,
    /** Marks a picture as loaded. The first few land at once, so the box is never empty. */
    onReady(name: PictureName) {
      ready.current.add(name);
      if (started.current || ready.current.size < 4) return;
      started.current = true;
      for (let i = 0; i < 12 && up.current.length < 3; i++) land();
    },
  };
}
