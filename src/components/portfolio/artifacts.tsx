"use client";

import { callScript } from "@/lib/naqah-call";
import type { ProjectId } from "@/lib/projects";
import { AmanahClaimDemo } from "./demos/amanah-claim";
import { GthrzStatesDemo } from "./demos/gthrz-states";
import { KashtaScoreDemo } from "./demos/kashta-score";
import { TammeniScheduleDemo } from "./demos/tammeni-schedule";

/**
 * Product artifacts that sit beside each project's decision: small, honest
 * pieces of the product itself, most of them a short demo to try (see ./demos).
 * Simulations are labelled as such. Before hydration each one renders its
 * complete, read-only content.
 */

/* ---------- Naqah: the facts a call leaves behind ---------- */

export function NaqahFacts({ compact = false }: { compact?: boolean }) {
  const worker = callScript.filter((l) => l.kind === "worker").slice(0, compact ? 1 : 3);
  const facts = callScript.filter((l) => l.kind === "fact");
  const owner = callScript.find((l) => l.kind === "event" && l.time === "7:00 pm");
  return (
    <div className="vb-art vb-art-naqah" data-ui="">
      <p className="vb-art-label">Simulated sample of a Naqah call</p>
      <div className="vb-art-naqah-grid">
        <div>
          <p className="vb-art-h">The worker says</p>
          <ul className="vb-art-lines">
            {worker.map((line, i) =>
              line.kind === "worker" ? (
                <li key={i}>
                  <span lang="ar">{line.ar}</span>
                  <span className="vb-art-en">{line.en}</span>
                </li>
              ) : null,
            )}
          </ul>
        </div>
        <div>
          <p className="vb-art-h">Naqah keeps</p>
          <ul className="vb-art-facts">
            {facts.map((fact, i) =>
              fact.kind === "fact" ? (
                <li key={i} data-flag={fact.flag ? "true" : undefined}>
                  <span>{fact.label}</span>
                  <strong>{fact.value}</strong>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      </div>
      {owner && owner.kind === "event" ? (
        <p className="vb-art-owner">
          <strong>{owner.time}</strong> {owner.text}
        </p>
      ) : null}
    </div>
  );
}

export function DecisionArtifact({ id }: { id: ProjectId }) {
  switch (id) {
    case "naqah":
      return <NaqahFacts />;
    case "tammeni":
      return <TammeniScheduleDemo />;
    case "kashta":
      return <KashtaScoreDemo />;
    case "amanah":
      return <AmanahClaimDemo />;
    case "gthrz":
      return <GthrzStatesDemo />;
    default:
      return null;
  }
}
