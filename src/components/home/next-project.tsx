"use client";

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import type { Project } from "@/lib/projects";
import { swellLine } from "@/lib/stretch";
import { useStill } from "@/lib/use-media";
import { BigName } from "./stretched";

/** The way on: the next project's name, giant, swelling under the mouse like the home page's last line. */
export function NextProject({ project }: { project: Project }) {
  const link = useRef<HTMLAnchorElement>(null);
  const still = useStill();
  const line = () => link.current?.querySelector<HTMLElement>(".ms-fit");

  function swell(event: PointerEvent) {
    const word = line();
    if (word && !still && event.pointerType === "mouse") swellLine(word, event.clientX);
  }

  function settle() {
    const word = line();
    if (word) swellLine(word);
  }

  return (
    <Link ref={link} className="gz-next" href={`/#${project.id}`} onPointerMove={swell} onPointerLeave={settle}>
      <span className="gz-next-top">
        <span>Next project</span>
        <span className="ms-sr">: {project.name}. </span>
        <span>{project.tagline}</span>
      </span>
      <BigName name={project.name} />
    </Link>
  );
}
