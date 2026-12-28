"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { contact } from "@/lib/contact";
import { graduation } from "@/lib/portrait";

const facts = [
  { label: "Based in", value: "Riyadh" },
  { label: "Studied", value: "Computer Science, Queen Mary London" },
  { label: "Now", value: contact.status, live: true },
];

/**
 * A pass on a lanyard, hanging from the top of the page: the graduation
 * photograph and three facts. It swings a little towards the pointer, and a
 * tap gives it a push.
 */
export function Pass() {
  const rig = useRef<HTMLDivElement>(null);

  function lean(event: PointerEvent<HTMLDivElement>) {
    const node = rig.current;
    if (!node || event.pointerType !== "mouse") return;
    const box = node.getBoundingClientRect();
    const offset = (event.clientX - (box.left + box.width / 2)) / box.width;
    node.style.setProperty("--lean", `${Math.max(-1, Math.min(1, offset)) * -5}deg`);
  }

  function rest() {
    rig.current?.style.setProperty("--lean", "0deg");
  }

  function push() {
    const node = rig.current;
    if (!node) return;
    node.dataset.push = "false";
    // Reading the box restarts the swing when it is pushed again mid-swing.
    void node.offsetWidth;
    node.dataset.push = "true";
  }

  return (
    <div className="vb-pass-zone" onPointerMove={lean} onPointerLeave={rest} onPointerDown={push}>
      <div className="vb-pass-rig" ref={rig}>
        <div className="vb-pass-swing" data-rise="2">
          <span className="vb-pass-strap" aria-hidden="true" />
          <span className="vb-pass-clip" aria-hidden="true" />
          <figure className="vb-pass">
            <span className="vb-pass-slot" aria-hidden="true" />
            <div className="vb-pass-photo">
              <Image
                src={graduation.src}
                alt={graduation.alt}
                width={graduation.width}
                height={graduation.height}
                sizes="(max-width: 899px) 60vw, 26rem"
                preload
              />
            </div>
            <figcaption>
              <dl className="vb-pass-facts">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd data-live={fact.live ? "true" : undefined}>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
