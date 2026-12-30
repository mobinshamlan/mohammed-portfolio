"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { alike, frames } from "@/lib/opening";
import { cropsOf, type Crop } from "@/lib/pictures";
import { between, pick, shuffle } from "@/lib/random";
import { useStill } from "@/lib/use-media";

/** The cutting starts once this many pictures have loaded. */
const ENOUGH = 4;
/** A flashing screen can hurt people, so the page colour never changes faster than this. */
const COLOUR_GAP_MS = 450;

/** One picture's turn, in milliseconds. In a hushed one the giant name is gone and his name is small. */
type Beat = { hushed: boolean; ms: number };

const blink = (): Beat => ({ hushed: true, ms: between(300, 400) });
const back = (): Beat => ({ hushed: false, ms: between(300, 480) });
/** About a second, over three pictures. */
const linger = (): Beat[] => Array.from({ length: 3 }, () => ({ hushed: true, ms: between(280, 380) }));

/** The hush comes a different way each time: a blink, a second, or a blink, back, then a second. */
const hush = () => pick([() => [blink()], linger, () => [blink(), back(), ...linger()]])();

type Shown = {
  at: number;
  crop: Crop;
  hushed: boolean;
  /** This picture has stopped, so its colour fills the page. */
  stopped: boolean;
};

const first: Shown = { at: 0, crop: cropsOf(frames[0].picture)[0], hushed: true, stopped: false };

/**
 * The opening's rhythm: fast, uneven cuts on white, hushed now and then; then
 * one picture stops and its colour fills the page; then fast again.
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
  const untilHush = useRef(8);
  /** What is left of the hush now playing. The page opens on a blink, so the rest of that one waits here. */
  const beats = useRef<Beat[] | null>(null);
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
    (stopped: boolean, hushed = false) => {
      if (!queue.current.length) queue.current = shuffle(frames.map((_, n) => n));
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
      current.current = { at, crop: pick(cropsOf(frames[at].picture)), hushed, stopped };
      setShown(current.current);
      light(stopped);
    },
    [light],
  );

  const running = playing && seen && loaded >= Math.min(ENOUGH, frames.length);
  useEffect(() => {
    if (!running) return;
    let timer: ReturnType<typeof setTimeout>;
    beats.current ??= [back(), ...linger()];
    const cut = () => {
      const { stopped } = current.current;
      untilStop.current--;
      untilHush.current--;
      if (!beats.current?.length && !stopped && untilHush.current < 0) {
        beats.current = hush();
        untilHush.current = Math.round(between(6, 16));
      }
      const beat = beats.current?.shift();
      const stop = !beat && untilStop.current < 0;
      if (stop) untilStop.current = Math.round(between(5, 10));
      advance(stop, beat?.hushed);
      timer = setTimeout(cut, beat?.ms ?? (stop ? between(800, 1200) : between(170, 460)));
    };
    timer = setTimeout(cut, current.current.stopped ? between(800, 1200) : between(300, 400));
    return () => clearTimeout(timer);
  }, [running, presses, advance]);

  useEffect(() => {
    const c = colour.current;
    return () => clearTimeout(c.later);
  }, []);

  return {
    ...shown,
    playing,
    /** The giant name is gone and his name is small. */
    quiet: playing && shown.hushed,
    // A visitor who asked for less motion starts on one stopped picture, in its colour.
    flood: flood ?? (playing ? "" : frames[shown.at].colour),
    next() {
      beats.current = [];
      advance(true);
      untilStop.current = 6;
      setPresses((n) => n + 1);
    },
    toggle() {
      const play = !playing;
      setChoice(play);
      // The picture on screen stays, so what you stopped on is what you keep.
      current.current = { ...current.current, hushed: false, stopped: !play };
      beats.current = [];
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
