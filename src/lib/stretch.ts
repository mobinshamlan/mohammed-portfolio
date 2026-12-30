/**
 * Giant words cut to an exact width. The display face has a width axis, so a
 * line fills the page by making its letters narrow and tall or wide and low,
 * instead of by being scaled.
 */

/** In parts of the font size: how tall a capital is, and how far it sits below the top of its line. */
export type LetterMetrics = { cap: number; lead: number };

type Line = {
  /** Width of each letter at 100px, at each of the five stops. */
  letters: number[][];
  t: number;
  size: number;
  width: number;
};

const STOPS = [50, 75, 100, 125, 150];
const lines = new WeakMap<HTMLElement, Line>();
let metrics: Promise<LetterMetrics> | undefined;

/** Waits for the display face, then reads its proportions once. */
export function loadMetrics(sample: HTMLElement) {
  metrics ??= (async () => {
    const font = `900 100px ${getComputedStyle(sample).fontFamily}`;
    await document.fonts.load(font).catch(() => undefined);
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return { cap: 0.7, lead: 0.15 };
    context.font = font;
    const h = context.measureText("H");
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down, actualBoundingBoxAscent: cap } = h;
    return { cap: cap / 100, lead: ((100 - (up + down)) / 2 + up - cap) / 100 };
  })();
  return metrics;
}

function lettersOf(el: HTMLElement) {
  return [...el.children] as HTMLElement[];
}

function measured(el: HTMLElement) {
  const known = lines.get(el);
  if (known) return known;
  const letters = lettersOf(el);
  const line: Line = { letters: letters.map(() => []), t: 0, size: 100, width: 0 };
  el.style.transform = "none";
  el.style.fontSize = "100px";
  for (const stop of STOPS) {
    letters.forEach((letter) => (letter.style.fontStretch = `${stop}%`));
    letters.forEach((letter, i) => line.letters[i].push(letter.getBoundingClientRect().width));
  }
  lines.set(el, line);
  return line;
}

/** A letter's width at `t`, from 0 (narrowest) to 1 (widest), between the measured stops. */
function letterWidth(widths: number[], t: number) {
  const k = Math.min(3.999, Math.max(0, t * 4));
  const i = Math.floor(k);
  return widths[i] + (widths[i + 1] - widths[i]) * (k - i);
}

function lineWidth(line: Line, t: number) {
  return line.letters.reduce((sum, widths) => sum + letterWidth(widths, t), 0);
}

/** Cuts a line to `width` with its letters at `t`. Returns the font size it needed. */
export function fitLine(el: HTMLElement, width: number, t: number, fixedSize?: number) {
  const line = measured(el);
  const size = fixedSize ?? (width / lineWidth(line, t)) * 100;
  Object.assign(line, { t, size, width });
  el.style.fontSize = `${size}px`;
  lettersOf(el).forEach((letter) => (letter.style.fontStretch = `${50 + t * 100}%`));
  el.style.transform = "none";
  el.style.transform = `scaleX(${width / el.getBoundingClientRect().width})`;
  return size;
}

/** Cuts a line at a set size: as wide as its letters go, but never past `width`. */
export function fitLineAt(el: HTMLElement, width: number, size: number) {
  const line = measured(el);
  const at = (t: number) => (lineWidth(line, t) * size) / 100;
  let low = 0;
  if (at(1) < width) {
    low = 1;
  } else {
    let high = 1;
    for (let i = 0; i < 14; i++) {
      const middle = (low + high) / 2;
      if (at(middle) > width) high = middle;
      else low = middle;
    }
  }
  const real = at(low);
  fitLine(el, real * Math.min(1, width / real), low, size);
}

/** A line that is too short for its box may be pulled this much wider. */
const PULL = 1.4;

/** Cuts a line to the width of its parent, never taller than it, hanging from the top or standing on the bottom. */
export function fitInBox(el: HTMLElement, { cap, lead }: LetterMetrics, t: number, stands: boolean) {
  const box = el.parentElement;
  if (!box) return;
  let size = fitLine(el, box.clientWidth, t);
  const most = box.clientHeight / cap;
  if (size > most) {
    size = most;
    fitLineAt(el, box.clientWidth, size);
    // Its widest letters may still fall short of the page.
    const wide = el.getBoundingClientRect().width;
    if (wide < box.clientWidth - 1) fitLine(el, Math.min(box.clientWidth, wide * PULL), 1, size);
  }
  el.style.top = `${stands ? box.clientHeight - size * (cap + lead) : -size * lead}px`;
}

/** The letters near `x` swell and the others make room. Without `x` the line settles again. */
export function swellLine(el: HTMLElement, x?: number) {
  const line = lines.get(el);
  if (!line?.width) return;
  const box = el.getBoundingClientRect();
  const letters = lettersOf(el);
  const stretch = letters.map((letter) => {
    if (x === undefined) return line.t;
    const r = letter.getBoundingClientRect();
    const d = (r.left + r.width / 2 - x) / (box.width * 0.13);
    const near = Math.exp(-d * d);
    const shrink = line.t > 0.5 ? (line.t - 0.1) * (1 - near) * 0.8 : 0;
    return Math.min(1, line.t + (1.05 - line.t * 0.4) * near) - shrink;
  });
  const sum = stretch.reduce((total, t, i) => total + letterWidth(line.letters[i], t), 0);
  letters.forEach((letter, i) => (letter.style.fontStretch = `${50 + Math.max(0, stretch[i]) * 100}%`));
  el.style.transform = `scaleX(${line.width / ((sum * line.size) / 100)})`;
}
