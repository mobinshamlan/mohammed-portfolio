"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The road through the stops. It is measured from where the stop markers
 * actually sit, so it winds between the two rows on wide screens and runs
 * down the left on phones. The blue line draws itself as the page scrolls and
 * each marker lights up as the line reaches it. Decorative; fully drawn under
 * reduced motion, and the stops read in order without it.
 */

type Point = { x: number; y: number };

/** How far the drawn end trails the scroll target each frame (0..1). */
const EASE = 0.16;

const r1 = (n: number) => Math.round(n * 10) / 10;

function roadPath(points: Point[]) {
  const parts = [`M${r1(points[0].x)} ${r1(points[0].y)}`];
  for (let i = 1; i < points.length; i += 1) {
    const p = points[i - 1];
    const q = points[i];
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      // Across: leave and arrive level, so the road swings between the rows.
      parts.push(`C${r1(p.x + dx / 2)} ${r1(p.y)} ${r1(q.x - dx / 2)} ${r1(q.y)} ${r1(q.x)} ${r1(q.y)}`);
    } else {
      // Down: a gentle bend to one side and back, alternating each leg.
      const w = (i % 2 ? 1 : -1) * Math.min(10, Math.max(p.x - 3, 0));
      parts.push(
        `C${r1(p.x + w)} ${r1(p.y + dy * 0.35)} ${r1(q.x + w)} ${r1(q.y - dy * 0.35)} ${r1(q.x)} ${r1(q.y)}`,
      );
    }
  }
  return parts;
}

export function RoadMap({ label, children }: { label: string; children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const bed = useRef<SVGPathElement>(null);
  const lane = useRef<SVGPathElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = wrap.current;
    const canvas = svg.current;
    const road = line.current;
    if (!root || !canvas || !road || !bed.current || !lane.current) return;
    const surfaces = [bed.current, lane.current, road];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let total = 0;
    let marks: number[] = [];
    let stops: HTMLElement[] = [];
    let drawn = 0;
    let raf = 0;

    function goal() {
      if (reduce.matches || !root) return total;
      const box = root.getBoundingClientRect();
      const vh = window.innerHeight;
      // Across (wide screens) the road is short, so it finishes as its last stop comes into
      // view; down the left (phones) the tip follows a line a little below mid-screen.
      const anchor = box.width > box.height ? 0.96 : 0.7;
      const f = (vh * anchor - box.top) / box.height;
      return Math.min(Math.max(f, 0), 1) * total;
    }

    function paint() {
      road!.style.strokeDashoffset = `${total - drawn}`;
      stops.forEach((stop, i) => {
        stop.dataset.reached = drawn > 0.5 && drawn >= marks[i] - 1 ? "true" : "false";
      });
    }

    function build() {
      if (!root) return;
      const box = root.getBoundingClientRect();
      const pins = Array.from(root.querySelectorAll<HTMLElement>(".vb-road-pin"));
      if (pins.length < 2 || box.width === 0) return;
      stops = pins.map((pin) => pin.closest("li") as HTMLElement);
      const points = pins.map((pin) => {
        const r = pin.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      });
      const parts = roadPath(points);
      canvas!.setAttribute("viewBox", `0 0 ${r1(box.width)} ${r1(box.height)}`);
      // Where each marker falls along the road, for lighting it as the line arrives.
      marks = parts.map((_, i) => {
        road!.setAttribute("d", parts.slice(0, i + 1).join(""));
        return i === 0 ? 0 : road!.getTotalLength();
      });
      const d = parts.join("");
      surfaces.forEach((path) => path.setAttribute("d", d));
      total = road!.getTotalLength();
      road!.style.strokeDasharray = `${total} ${total}`;
      root.dataset.road = "on";
      drawn = goal();
      paint();
    }

    function tick() {
      const target = goal();
      const gap = target - drawn;
      drawn = Math.abs(gap) < 0.6 ? target : drawn + gap * EASE;
      paint();
      raf = drawn !== target ? requestAnimationFrame(tick) : 0;
    }

    function onScroll() {
      if (!raf) raf = requestAnimationFrame(tick);
    }

    build();
    const resize = new ResizeObserver(build);
    resize.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    reduce.addEventListener("change", build);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      reduce.removeEventListener("change", build);
    };
  }, []);

  return (
    <div ref={wrap} className="vb-road">
      <svg ref={svg} className="vb-road-svg" aria-hidden="true" focusable="false">
        <path ref={bed} className="vb-road-bed" />
        <path ref={lane} className="vb-road-lane" />
        <path ref={line} className="vb-road-line" />
      </svg>
      <ol className="vb-road-stops" aria-label={label}>
        {children}
      </ol>
    </div>
  );
}
