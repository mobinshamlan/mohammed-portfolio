import { gthrzShots, type GthrzShot } from "@/lib/gthrz";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";
import { LockIcon, PinIcon } from "./icons";

type Step = {
  actor: "Host" | "Guest";
  title: string;
  body: string;
  shot: GthrzShot;
};

const steps: Step[] = [
  {
    actor: "Host",
    title: "Creates the event",
    body: "Title, time, place, cover and a bring list. The AI planner can suggest the rest.",
    shot: gthrzShots.create,
  },
  {
    actor: "Host",
    title: "Picks the privacy",
    body: "Public or invite code only. When the address appears. Guest names and photos on or off.",
    shot: gthrzShots.privacy,
  },
  {
    actor: "Guest",
    title: "Asks to join",
    body: "Found in Discover or with an invite code. The host approves each guest.",
    shot: gthrzShots.discover,
  },
  {
    actor: "Guest",
    title: "Gets the address on time",
    body: "At the time the host chose, with the lineup and the shared bring list.",
    shot: gthrzShots.details,
  },
];

/** Who can read the exact address, before and after the reveal time. */
const rows = [
  { who: "Host", on: [true, true] },
  { who: "Approved guest", on: [false, true] },
  { who: "Waiting guest", on: [false, false] },
  { who: "A stranger", on: [false, false], star: true },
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
    <section
      id="how"
      className="gzp-section gzp-how"
      aria-labelledby="how-title"
    >
      <Reveal>
        <p className="gzp-kicker">How it works</p>
        <h2 id="how-title" className="gzp-h2">
          The address comes last.
        </h2>
      </Reveal>

      <ol className="gzp-steps">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="gzp-step"
            data-actor={step.actor.toLowerCase()}
          >
            <Reveal delay={index * 0.05} className="gzp-step-in">
              <div className="gzp-step-art">
                <GthrzImg
                  shot={step.shot}
                  sizes="(min-width: 1100px) 200px, (min-width: 700px) 30vw, 30vw"
                />
              </div>
              <div className="gzp-step-text">
                <p className="gzp-step-actor">
                  <span className="gzp-step-num">{index + 1}</span>
                  {step.actor}
                </p>
                <h3 className="gzp-step-title">{step.title}</h3>
                <p className="gzp-step-body">{step.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal className="gzp-lanes-wrap">
        <figure className="gzp-lanes">
          <figcaption id="lanes-title" className="gzp-lanes-title">
            Who sees the address
            <span className="gzp-lanes-sub">
              Before and after the reveal time the host set.
            </span>
          </figcaption>
          <div className="gzp-lanes-body">
            <table aria-labelledby="lanes-title">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="vb-sr">Who</span>
                  </th>
                  <th scope="col">Before</th>
                  <th scope="col">After</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.who}>
                    <th scope="row">{row.who}</th>
                    <Cell on={row.on[0]} />
                    <Cell on={row.on[1]} star={row.star} />
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="gzp-lanes-note">
              *Unless the host picks &ldquo;All viewers&rdquo; on a public
              event.
            </p>
          </div>
        </figure>
      </Reveal>
    </section>
  );
}
