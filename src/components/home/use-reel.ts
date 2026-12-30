"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { alike, frames } from "@/lib/opening";
import { cropsOf, type Crop } from "@/lib/pictures";
import { between, pick, shuffle } from "@/lib/random";
import { useStill } from "@/lib/use-media";

/** Each round opens with his name small; the giant one cuts in after this many pictures. */
const QUIET = 3;
/** The cutting starts once this many pictures have loaded. */
const ENOUGH = 4;
/** A flashing screen can hurt people, so the page colour never changes faster than this. */
const COLOUR_GAP_MS = 450;

type Shown = {
  at: number;
  crop: Crop;
  /** Pictures since the round began. */
  round: number;
  /** This picture has stopped, so its colour fills the page. */
  stopped: boolean;
};

const first: Shown = { at: 0, crop: cropsOf(frames[0].picture)[0], round: 0, stopped: false };

/**
 * The opening's rhythm: fast, uneven cuts on white; then one picture stops
 * and its colour fills the page; then fast again.
 */
export function useReel(seen: boolean) {
  const still = useStill();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !still;
  const [shown, setShown] = useState(first);
  const [flood, setFlood] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [presses, setPresses] = useState(0);

  const current = useRef(first);
  const queue = useRef<number[]>([]);
  const ready = useRef(new Set<number>());
  const untilStop = useRef(7);
  /** The colour of the last picture that stopped. */
  const filled = useRef("");
  const colour = useRef({ now: "", turned: -Infinity, later: undefined as ReturnType<typeof setTimeout> | undefined });

  const light = useCallback(function light(on: boolean) {
    const c = colour.current;
    clearTimeout(c.later);
    const next = on ? frames[current.current.at].colour : "";
    if (next === c.now) return;
    const wait = COLOUR_GAP_MS - (performance.now() - c.turned);
    if (wait > 0) {
      c.later = setTimeout(() => light(on), wait);
      return;
    }
    c.turned = performance.now();
    c.now = next;
    setFlood(next);
  }, []);

  /** The next picture of the round: every one once, in a new order each time. Skips any still loading. */
  const advance = useCallback(
    (stopped: boolean) => {
      let { round } = current.current;
      round++;
      if (!queue.current.length) {
        queue.current = shuffle(frames.map((_, n) => n));
        round = 0;
      }
      const usable = (n: number) => ready.current.has(n) && n !== current.current.at;
      const fresh = (n: number) => usable(n) && !(stopped && filled.current && alike(frames[n].colour, filled.current));
      let i = queue.current.findLastIndex(fresh);
      if (i < 0 && stopped) {
        // Only look-alikes are left in this round, so the next one is shuffled in under them.
        queue.current = [...shuffle(frames.map((_, n) => n)), ...queue.current];
        i = queue.current.findLastIndex(fresh);
      }
      if (i < 0) i = queue.current.findLastIndex(usable);
      if (i < 0) {
        queue.current = [];
        return;
      }
      const [at] = queue.current.splice(i, 1);
      if (stopped) filled.current = frames[at].colour;
      current.current = { at, crop: pick(cropsOf(frames[at].picture)), round, stopped };
      setShown(current.current);
      light(stopped);
    },
    [light],
  );

  const running = playing && seen && loaded >= Math.min(ENOUGH, frames.length);
  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout>;
    const roll = (stopped: boolean) => {
      timer = setTimeout(
        () => {
          const stop = --untilStop.current < 0 && current.current.round >= QUIET;
          if (stop) untilStop.current = Math.round(between(5, 10));
          advance(stop);
          roll(stop);
        },
        stopped ? between(800, 1200) : between(170, 460),
      );
    };
    roll(current.current.stopped);
    return () => clearTimeout(timer);
  }, [running, presses, advance]);

  useEffect(() => {
    const c = colour.current;
    return () => clearTimeout(c.later);
  }, []);

  return {
    ...shown,
    playing,
    /** His name is small for the first pictures of a round. */
    quiet: playing && shown.round < QUIET && !shown.stopped,
    // A visitor who asked for less motion starts on one stopped picture, in its colour.
    flood: flood ?? (playing ? "" : frames[shown.at].colour),
    next() {
      advance(true);
      untilStop.current = 6;
      setPresses((n) => n + 1);
    },
    toggle() {
      const play = !playing;
      setChoice(play);
      // The picture on screen stays, so what you stopped on is what you keep.
      current.current = { ...current.current, stopped: !play };
      setShown(current.current);
      untilStop.current = 4;
      if (play && flood === null) setFlood("");
      light(!play);
    },
    onReady(at: number) {
      ready.current.add(at);
      setLoaded(ready.current.size);
    },
  };
}
