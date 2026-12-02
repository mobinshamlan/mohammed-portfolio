import type { ReactNode } from "react";
import { gthrzShots, type GthrzShot } from "@/lib/gthrz";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";
import { GateMark, LockIcon, PinIcon } from "./icons";

type Step = {
  actor: "Host" | "Guest";
  title: string;
  text: string;
  shot?: GthrzShot;
  art?: ReactNode;
  caption: string;
};

/** The host's request card, drawn with the app's own wording. */
function RequestCard() {
  return (
    <div className="gzp-how-card" aria-hidden="true">
      <p className="gzp-how-card-head">
        <GateMark />
        Requests
      </p>
      {[
        { name: "Sara", tone: "2", state: "pending" },
        { name: "Omar", tone: "3", state: "going" },
        { name: "Lina", tone: "4", state: "pending" },
      ].map((guest) => (
        <div key={guest.name} className="gzp-how-card-row">
          <span className="gzp-avatar" data-tone={guest.tone}>
            {guest.name[0]}
          </span>
          <span className="gzp-how-card-name">
            {guest.name}
            <small data-state={guest.state}>{guest.state === "going" ? "Going" : "Waiting for approval"}</small>
          </span>
          {guest.state === "pending" ? (
            <span className="gzp-how-card-actions">
              <span className="gzp-pill" data-tone="violet">Approve</span>
              <span className="gzp-pill">Decline</span>
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

const steps: Step[] = [
  {
    actor: "Host",
    title: "Creates the event",
    text: "Picks who can join and when the address appears.",
    shot: gthrzShots.privacy,
    caption: "New Event · privacy",
  },
  {
    actor: "Guest",
    title: "Asks to join",
    text: "Finds it in Discover or enters a 6-character code.",
    shot: gthrzShots.discover,
    caption: "Discover",
  },
  {
    actor: "Host",
    title: "Approves or declines",
    text: "Says yes or no to each request. Approval is optional.",
    art: <RequestCard />,
    caption: "Requests",
  },
  {
    actor: "Guest",
    title: "Gets the address on time",
    text: "Sees the address at the host’s chosen time.",
    shot: gthrzShots.details,
    caption: "“Location revealed 2h before”",
  },
];

/** Who can read the exact address, across the time before the event. */
const lanes = [
  { who: "Host", on: [true, true] },
  { who: "Approved guest", on: [false, true] },
  { who: "Waiting guest", on: [false, false] },
  { who: "Someone browsing", on: [false, false], star: true },
];

function Cell({ on, star }: { on: boolean; star?: boolean }) {
  return (
    <td data-on={on || undefined}>
      {on ? <PinIcon /> : <LockIcon />}
      {on ? "Sees it" : "Hidden"}
      {star ? "*" : null}
    </td>
  );
}

export function GthrzHow() {
  return (
    <section id="how" className="gzp-section gzp-how" aria-labelledby="how-title">
      <Reveal>
        <p className="gzp-kicker">How it works</p>
        <h2 id="how-title" className="gzp-h2">
          The address comes last.
        </h2>
      </Reveal>

      <ol className="gzp-steps">
        {steps.map((step, index) => (
          <li key={step.title} className="gzp-step" data-actor={step.actor.toLowerCase()}>
            <Reveal delay={index * 0.05}>
              <figure className="gzp-step-art">
                {step.shot ? (
                  <GthrzImg shot={step.shot} sizes="(min-width: 1100px) 220px, (min-width: 700px) 30vw, 40vw" />
                ) : (
                  step.art
                )}
                <figcaption>{step.caption}</figcaption>
              </figure>
              <p className="gzp-step-actor">
                <span className="gzp-step-num">{index + 1}</span>
                {step.actor}
              </p>
              <h3 className="gzp-step-title">{step.title}</h3>
              <p className="gzp-step-text">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal className="gzp-lanes-wrap">
        <figure className="gzp-lanes">
          <figcaption id="lanes-title" className="gzp-lanes-title">
            Who sees the address
            <span className="gzp-lanes-setup">Approval on · Going only · Reveal 2h before</span>
          </figcaption>
          <table aria-labelledby="lanes-title">
            <thead>
              <tr>
                <th scope="col">
                  <span className="vb-sr">Who</span>
                </th>
                <th scope="col">Before 2h</th>
                <th scope="col">Last 2h</th>
              </tr>
            </thead>
            <tbody>
              {lanes.map((lane) => (
                <tr key={lane.who}>
                  <th scope="row">{lane.who}</th>
                  <Cell on={lane.on[0]} />
                  <Cell on={lane.on[1]} star={lane.star} />
                </tr>
              ))}
            </tbody>
          </table>
          <p className="gzp-lanes-note">
            *Unless the host picks &ldquo;All viewers&rdquo; on a public event.
          </p>
        </figure>
      </Reveal>
    </section>
  );
}
