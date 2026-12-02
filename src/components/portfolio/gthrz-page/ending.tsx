import { gthrzShots } from "@/lib/gthrz";
import { projectById } from "@/lib/projects";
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
  { title: "The app", text: "Every screen, React Native + Expo" },
  { title: "Privacy rules", text: "Row-level security + address function" },
  { title: "Smart Planner", text: "Edge function + inline suggestions" },
  { title: "Backend", text: "Phone sign-in, live updates, push, tests" },
];

/** The app's other screens, then the work split into parts. */
export function GthrzEnding() {
  return (
    <>
      <section id="screens" className="gzp-section gzp-screens" aria-labelledby="screens-title">
        <Reveal>
          <p className="gzp-kicker">More of the app</p>
          <h2 id="screens-title" className="gzp-h2">
            Screens from the app
          </h2>
          <p className="gzp-intro">Tap one to enlarge it.</p>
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
                title={`${shot.caption} screen`}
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
        <Reveal className="gzp-part-band">
          <h2 id="part-title" className="gzp-part-title">
            My part
          </h2>
          <ul className="gzp-part-list">
            {work.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
          <div className="gzp-part-actions">
            <a href={project.links[0].href} className="gzp-btn" target="_blank" rel="noreferrer">
              Code on GitHub
              <span aria-hidden="true">↗</span>
              <span className="vb-sr"> (opens in a new tab)</span>
            </a>
            <a href="#try" className="gzp-btn gzp-btn-quiet">
              Back to the try-it <span aria-hidden="true">↑</span>
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
