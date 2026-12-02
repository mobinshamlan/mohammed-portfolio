import Link from "next/link";
import { gthrzShots } from "@/lib/gthrz";
import { projectById } from "@/lib/projects";
import { publicUrl } from "@/lib/site";
import { GthrzImg } from "../gthrz-img";
import { GateMark } from "./icons";

const project = projectById.gthrz;
const repo = project.links[0].href;

/**
 * The first screen: what Gthrz is in one sentence, the two ways in (try it
 * here, or read the code), and the app's own event page with the host's
 * request card beside it. The violet gate from the logo runs between them.
 */
export function GthrzHero() {
  return (
    <header className="gzp-hero">
      <div className="gzp-hero-copy">
        <p className="vb-crumbs">
          <Link href="/#work"><span aria-hidden="true">← </span>All work</Link>
        </p>
        <h1 className="gzp-hero-name">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={publicUrl("/images/projects/gthrz/logo.svg")} alt="" width={48} height={48} />
          Gthrz
        </h1>
        {/* Phones get the app's event screen beside the first lines; wider screens show it on the right. */}
        <div className="gzp-hero-thumb" aria-hidden="true">
          <GthrzImg shot={gthrzShots.details} sizes="8rem" decorative />
        </div>
        <p className="gzp-hero-lead">
          A phone app for hosting gatherings without handing your address to strangers.
        </p>
        <p className="gzp-hero-text">
          Guests find an event or use an invite code to join. The host can require approval for each guest,
          and chooses who sees the exact address and when. By default, only guests who are going see it.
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
        <div className="gzp-hero-phone">
          <GthrzImg shot={gthrzShots.details} sizes="(min-width: 900px) 300px, 62vw" priority />
        </div>
        <div className="gzp-hero-request" aria-hidden="true">
          <p className="gzp-hero-request-head">
            <GateMark />
            Host · Pizza Night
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
        <figcaption>
          The guest&rsquo;s event page from the app. The address line reads
          &ldquo;Location revealed 2h before&rdquo; until the host&rsquo;s chosen time.
        </figcaption>
      </figure>

      <dl className="gzp-hero-facts">
        <div>
          <dt>My part</dt>
          <dd>Built it on my own: app, database rules, AI planner</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>{project.dates}</dd>
        </div>
        <div>
          <dt>Built with</dt>
          <dd>React Native, Expo, TypeScript, Supabase</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>Not in the app stores yet. The code is public; the demo below runs on sample data.</dd>
        </div>
      </dl>
    </header>
  );
}
