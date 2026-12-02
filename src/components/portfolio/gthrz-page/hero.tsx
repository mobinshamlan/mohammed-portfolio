import { gthrzShots } from "@/lib/gthrz";
import { projectById } from "@/lib/projects";
import { GthrzImg } from "../gthrz-img";
import { GateMark } from "./icons";

const project = projectById.gthrz;
const repo = project.links[0].href;

/** The build in one slim line, each fact with a label for screen readers. */
const facts = [
  { label: "My part", value: "Solo build by Mohammed Bin Shamlan" },
  { label: "When", value: project.dates },
  { label: "Built with", value: "React Native, Expo, Supabase" },
  { label: "Status", value: "Not in the app stores" },
];

/**
 * The first screen: what Gthrz is in one sentence, the two ways in (try it
 * here, or read the code), and the guest's event page with the host's request
 * card resting on its edge: both sides of the same moment, side by side.
 */
export function GthrzHero() {
  return (
    <header id="top" className="gzp-hero">
      <div className="gzp-hero-copy">
        <h1 className="gzp-hero-name">Gthrz</h1>
        <p className="gzp-hero-lead">A privacy-first app for hosting gatherings.</p>
        <p className="gzp-hero-text">
          Guests ask to join. The host decides who gets the address, and when.
        </p>
        <div className="gzp-hero-actions">
          <a href="#try" className="gzp-btn">
            Try the host&rsquo;s side
            <span aria-hidden="true">↓</span>
          </a>
          <a href={repo} className="gzp-btn gzp-btn-quiet" target="_blank" rel="noreferrer">
            Code on GitHub
            <span aria-hidden="true">↗</span>
            <span className="vb-sr"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <figure className="gzp-hero-art">
        <div className="gzp-hero-stage">
          <div className="gzp-hero-phone">
            <GthrzImg shot={gthrzShots.details} sizes="(min-width: 900px) 340px, 70vw" priority />
          </div>
          <div className="gzp-hero-request" aria-hidden="true">
            <p className="gzp-hero-request-head">
              <GateMark />
              Host · Pizza Night
              <span className="gzp-hero-request-tag">Sample</span>
            </p>
            <p className="gzp-hero-request-who">
              <span className="gzp-avatar" data-tone="2">S</span>
              <span>
                <strong>Sara</strong>
                asked to join
              </span>
            </p>
            <p className="gzp-hero-request-actions">
              <span className="gzp-pill" data-tone="violet">Approve</span>
              <span className="gzp-pill">Decline</span>
            </p>
          </div>
        </div>
        <figcaption>
          The app&rsquo;s guest view: &ldquo;Location revealed 2h before&rdquo;. The card beside it is a drawn sample of the host&rsquo;s request.
        </figcaption>
      </figure>

      <dl className="gzp-hero-facts">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="vb-sr">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
