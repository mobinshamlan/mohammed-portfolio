import { gthrzShots } from "@/lib/gthrz";
import { DocumentViewer } from "../document-viewer";
import { GthrzImg } from "../gthrz-img";
import { Reveal } from "../reveal";

const gallery = [
  gthrzShots.welcome,
  gthrzShots.home,
  gthrzShots.events,
  gthrzShots.create,
  gthrzShots.detailsMore,
  gthrzShots.profile,
];

/** The app's other screens: the last stop before the footer. */
export function GthrzEnding() {
  return (
    <>
      <section id="screens" className="gzp-section gzp-screens" aria-labelledby="screens-title">
        <Reveal>
          <p className="gzp-kicker">Screens</p>
          <h2 id="screens-title" className="gzp-h2">
            The rest of the app.
          </h2>
          <p className="gzp-intro">Six more screens from the app. Tap one to enlarge it.</p>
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
                  <GthrzImg shot={shot} sizes="(max-width: 559px) 45vw, (max-width: 899px) 30vw, 200px" decorative />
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
    </>
  );
}
