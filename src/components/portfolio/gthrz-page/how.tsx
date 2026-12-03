import type { ReactNode } from "react";
import { gthrzShots } from "@/lib/gthrz";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";
import { PinIcon } from "./icons";

/* Line icons for the four settings. Decorative: each sits beside its label. */
function Svg({ children }: { children: ReactNode }) {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

function FindIcon() {
  return (
    <Svg>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 4.5 4.5" />
    </Svg>
  );
}

function DoorIcon() {
  return (
    <Svg>
      <path d="M6 20.5V5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 5v15.5M4 20.5h16" />
      <circle cx="14.5" cy="12.5" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

function PeopleIcon() {
  return (
    <Svg>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M15.5 5.6a3.25 3.25 0 0 1 0 5.8M17.5 14.4a5.5 5.5 0 0 1 3 5.1" />
    </Svg>
  );
}

function ShieldIcon() {
  return (
    <Svg>
      <path d="M12 3.5 5 6.2v5.3c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6.2Z" />
      <path d="m9 12 2.2 2.2L15.3 10" />
    </Svg>
  );
}

type Setting = {
  key: string;
  icon: ReactNode;
  label: string;
  /** One or two decisions, each with its options. */
  choices: { name?: string; options: string[] }[];
  note: string;
};

const settings: Setting[] = [
  {
    key: "find",
    icon: <FindIcon />,
    label: "Who can find it",
    choices: [{ options: ["Public", "Invite code"] }],
    note: "Private events open only with the code.",
  },
  {
    key: "join",
    icon: <DoorIcon />,
    label: "Who gets in",
    choices: [{ options: ["Auto approve", "Manual approval"] }],
    note: "Manual: the host approves each request.",
  },
  {
    key: "address",
    icon: <PinIcon />,
    label: "When the address appears",
    choices: [
      { name: "When", options: ["Visible now", "Reveal later"] },
      { name: "To whom", options: ["Going only", "All viewers"] },
    ],
    note: "Reveal later hides it until a set time. All viewers works on public events only.",
  },
  {
    key: "guests",
    icon: <PeopleIcon />,
    label: "Who sees the guest list",
    choices: [
      { name: "Names", options: ["Shown", "Hidden"] },
      { name: "Photos", options: ["Shown", "Hidden"] },
    ],
    note: "Only going guests see it, and only if both are shown.",
  },
];

const flow = [
  { who: "host", text: "Host sets the rules" },
  { who: "guest", text: "Guests ask to join" },
  { who: "host", text: "Host approves" },
  { who: "guest", text: "Each guest sees only what they’re allowed, when they’re allowed" },
] as const;

export function GthrzHow() {
  return (
    <section id="how" className="gzp-section gzh" aria-labelledby="how-title">
      {/* Phones: heading, the two screens, then the settings. Wide: the
          heading across the top, the screens beside the settings. */}
      <div className="gzh-grid">
        <Reveal className="gzh-head">
          <p className="gzp-kicker">How it works</p>
          <h2 id="how-title" className="gzp-h2">
            The host decides who sees what.
          </h2>
          <p className="gzp-intro">
            Every event carries four privacy settings, chosen by the host.
            The address is just one of them.
          </p>
        </Reveal>

        <Reveal className="gzh-stage">
          <figure className="gzh-phone gzh-phone-host">
            {/* Phones show a close crop of the Privacy card so its text reads;
                wide screens show the whole screen. */}
            <div className="gzh-shot">
              <GthrzImg
                shot={gthrzShots.privacy}
                sizes="(min-width: 900px) 300px, 110vw"
              />
            </div>
            <figcaption>
              <span className="gzh-dot" aria-hidden="true" />
              The host sets it
            </figcaption>
          </figure>
          <figure className="gzh-phone gzh-phone-guest">
            <GthrzImg
              shot={{
                ...gthrzShots.details,
                alt: "A guest’s view of the event: Location revealed 2h before, with guest approval on.",
              }}
              sizes="(min-width: 900px) 260px, 13rem"
            />
            <figcaption>
              <span className="gzh-dot" aria-hidden="true" />
              A guest sees this
            </figcaption>
          </figure>
        </Reveal>

        <div className="gzh-list">
          <ul className="gzh-settings">
            {settings.map((s, i) => (
              <li key={s.key} className="gzh-setting" data-kind={s.key}>
                <Reveal delay={i * 0.05} className="gzh-setting-in">
                  <span className="gzh-setting-icon">{s.icon}</span>
                  <div className="gzh-setting-body">
                    <h3 className="gzh-setting-label">{s.label}</h3>
                    {s.choices.map((set) => (
                      <div key={set.name ?? "only"} className="gzh-choice">
                        {set.name ? (
                          <span className="gzh-choice-name">{set.name}</span>
                        ) : null}
                        <ul
                          className="gzh-chips"
                          aria-label={set.name ? `${set.name}: choices` : "Choices"}
                        >
                          {set.options.map((c) => (
                            <li key={c} className="gzh-chip">
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <p className="gzh-setting-note">{s.note}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal>
            <p className="gzh-proof">
              <ShieldIcon />
              <span>
                These rules are kept on the server too, so a guest&rsquo;s phone never
                receives what they aren&rsquo;t allowed to see.
              </span>
            </p>
          </Reveal>
        </div>
      </div>

      <Reveal className="gzh-flow-wrap">
        <h3 id="how-flow" className="gzh-flow-title">
          From invite to doorstep
        </h3>
        <ol className="gzh-flow" aria-labelledby="how-flow">
          {flow.map((step, i) => (
            <li key={step.text} className="gzh-flow-step" data-who={step.who}>
              <span className="gzh-flow-num" aria-hidden="true">
                {i + 1}
              </span>
              {step.text}
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
