import Link from "next/link";
import type { CSSProperties } from "react";
import { gthrzShots } from "@/lib/gthrz";
import { fieldStyle, nextProject, previousProject, projectById, projectPage } from "@/lib/projects";
import { DocumentViewer } from "../document-viewer";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";

const project = projectById.gthrz;

const gallery = [
  gthrzShots.welcome,
  gthrzShots.home,
  gthrzShots.events,
  gthrzShots.create,
  gthrzShots.detailsMore,
  gthrzShots.profile,
];

const work = [
  { title: "The app", text: "Every screen in React Native and TypeScript with Expo: sign-in, Discover, the event form, the event page, requests, profile." },
  { title: "The privacy rules", text: "Per-event settings for the address, names and photos, enforced with row-level security and one function that hands out the address." },
  { title: "Smart Planner", text: "The edge function, its prompt and output shape, and the inline suggestions the host accepts one by one." },
  { title: "The rest of the backend", text: "Phone sign-in, live updates on the event page, push notifications, and the database tests." },
];

/** The app's other screens, the work split into parts, then the way on to other projects. */
export function GthrzEnding() {
  const previous = previousProject(project.id);
  const next = nextProject(project.id);
  return (
    <>
      <section className="gzp-section gzp-screens" aria-labelledby="screens-title">
        <Reveal>
          <p className="gzp-kicker">More of the app</p>
          <h2 id="screens-title" className="gzp-h2">
            Screens from the app
          </h2>
          <p className="gzp-intro">Captures of the app on an iPhone screen. Select one to enlarge it.</p>
        </Reveal>
        <div className="vb-screens vb-screens-phones gzp-gallery">
          {gallery.map((shot, index) => (
            <Reveal key={shot.src} delay={index * 0.04} className="vb-screen vb-screen-phone">
              <DocumentViewer
                triggerClassName="vb-gallery-shot"
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                title={shot.caption}
                href={shot.src}
              >
                <span className="vb-capture" data-ui="">
                  <GthrzImg shot={shot} sizes="(max-width: 899px) 44vw, 200px" decorative />
                </span>
                <span className="vb-gallery-label">
                  <span>
                    <span className="vb-sr">Enlarge </span>
                    {shot.caption}
                  </span>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                    <path d="M14 4h6v6M20 4l-6 6M10 20H4v-6m0 6 6-6" />
                  </svg>
                </span>
              </DocumentViewer>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="gzp-section gzp-part" aria-labelledby="part-title">
        <Reveal>
          <p className="gzp-kicker">My part</p>
          <h2 id="part-title" className="gzp-h2">
            I built it on my own, {project.dates.replace("–", " to ")}.
          </h2>
        </Reveal>
        <ul className="gzp-part-list">
          {work.map((item, index) => (
            <li key={item.title}>
              <Reveal delay={index * 0.05}>
                <h3 className="gzp-h3">{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal className="gzp-part-actions">
          <a href={project.links[0].href} className="gzp-btn" target="_blank" rel="noreferrer">
            Read the code on GitHub
            <span aria-hidden="true">↗</span>
            <span className="vb-sr"> (opens in a new tab)</span>
          </a>
          <a href="#try" className="gzp-btn gzp-btn-quiet">
            Back to the try-it <span aria-hidden="true">↑</span>
          </a>
        </Reveal>
      </section>

      <nav
        className="vb-case-next"
        aria-label="More projects"
        style={{ "--first-field": previous.field } as CSSProperties}
      >
        {[
          { item: previous, label: "Previous" },
          { item: next, label: "Next" },
        ].map(({ item, label }) => (
          <Link
            key={label}
            href={projectPage(item)}
            prefetch={item.id === "experiment" ? false : undefined}
            className="vb-case-next-link"
            style={fieldStyle(item)}
          >
            <span>{label}</span>
            <strong>
              {item.name}
              {item.arabic ? <span lang="ar">{item.arabic}</span> : null}
            </strong>
            <em>{item.tagline}</em>
          </Link>
        ))}
      </nav>
    </>
  );
}
