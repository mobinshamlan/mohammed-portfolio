import type { ReactNode } from "react";
import { gthrzShots, type GthrzShot } from "@/lib/gthrz";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";
import { GateMark } from "./icons";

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
    text: "Title, time and place, then the privacy settings: public or invite-code only, when the address appears, and whether guests see each other’s names and photos.",
    shot: gthrzShots.privacy,
    caption: "The privacy part of the New Event form.",
  },
  {
    actor: "Guest",
    title: "Asks to join",
    text: "Finds a public event in Discover, or types the six-character invite code the host shared. If the host requires approval, that’s a request, not a seat.",
    shot: gthrzShots.discover,
    caption: "Discover lists public events only.",
  },
  {
    actor: "Host",
    title: "Approves or declines",
    text: "With approval on, each request waits for the host. A declined guest can ask again; an approved guest is marked going. With it off, guests are going straight away.",
    art: <RequestCard />,
    caption: "Drawn from the app’s request wording.",
  },
  {
    actor: "Guest",
    title: "Gets the address on time",
    text: "Until the host’s chosen time, going guests see when the address will appear. Then the exact address shows up on the event page.",
    shot: gthrzShots.details,
    caption: "“Location revealed 2h before”, from the app.",
  },
];

/** Who can read the exact address, across the time before the event. */
const lanes = [
  { who: "Host", before: "Sees it", after: "Sees it", on: [true, true] },
  { who: "Approved guest", before: "Hidden until the reveal time", after: "Sees it", on: [false, true] },
  { who: "Guest waiting for approval", before: "Hidden", after: "Hidden", on: [false, false] },
  { who: "Someone browsing", before: "Hidden", after: "Hidden*", on: [false, false] },
];

export function GthrzHow() {
  return (
    <section id="how" className="gzp-section gzp-how" aria-labelledby="how-title">
      <Reveal>
        <p className="gzp-kicker">How it works</p>
        <h2 id="how-title" className="gzp-h2">
          Four steps, and the address is the last thing anyone gets.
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
            Who can read the exact address, with approval on, “Going only” and the reveal set to 2 hours before
          </figcaption>
          <table aria-labelledby="lanes-title">
            <thead>
              <tr>
                <th scope="col">
                  <span className="vb-sr">Who</span>
                </th>
                <th scope="col">Days before → 2h before</th>
                <th scope="col">2h before → start</th>
              </tr>
            </thead>
            <tbody>
              {lanes.map((lane) => (
                <tr key={lane.who}>
                  <th scope="row">{lane.who}</th>
                  <td data-on={lane.on[0] || undefined}>{lane.before}</td>
                  <td data-on={lane.on[1] || undefined}>{lane.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="gzp-lanes-note">
            *Unless the host picks &ldquo;All viewers&rdquo; on a public event. Guests see each other in the guest list only
            once they&rsquo;re going, and only if the host shows both names and photos.
          </p>
        </figure>
      </Reveal>
    </section>
  );
}
