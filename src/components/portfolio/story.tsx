import Image from "next/image";
import type { CSSProperties } from "react";
import { childhood, degree } from "@/lib/portrait";
import { projectById, type ProjectId } from "@/lib/projects";
import { DocumentViewer } from "./document-viewer";
import { JumpLink } from "./jump-link";
import { MusicShelf } from "./music-shelf";
import { SectionTitle } from "./section-title";
import { RoadMap } from "./story-map";
import { RoadStop } from "./story-route";

const homeWork: { id: ProjectId; use: string }[] = [
  { id: "tammeni", use: "School updates for parents" },
  { id: "kashta", use: "Finding a place to camp" },
  { id: "naqah", use: "Daily updates for ranch owners" },
  { id: "amanah", use: "A private lost-and-found desk" },
];

export function Story() {
  return (
    <section id="about" className="vb-story" aria-labelledby="about-title">
      <SectionTitle id="about-title" en="Where I come from" />

      <RoadMap label="My road so far, from Saudi Arabia to now">
        <RoadStop
          id="story-home"
          kind="home"
          side="up"
          when="Home"
          place="Saudi Arabia"
          art={
            <Image
              className="vb-road-child"
              src={childhood.src}
              alt={childhood.alt}
              width={childhood.width}
              height={childhood.height}
              sizes="(min-width: 900px) 7.5rem, 6rem"
            />
          }
        >
          <p className="vb-road-line">Where I grew up.</p>
        </RoadStop>

        <RoadStop side="down" when="Six months" place="Brighton">
          <p className="vb-road-line">I studied English.</p>
        </RoadStop>

        <RoadStop side="up" when="Foundation year" place="Kaplan International College London">
          <p className="vb-road-line">One year to get ready for university.</p>
        </RoadStop>

        <RoadStop
          id="journey"
          side="down"
          when="BSc Computer Science"
          place="Queen Mary University of London"
          art={
            <DocumentViewer
              triggerClassName="vb-road-doc"
              src={degree.src}
              width={degree.width}
              height={degree.height}
              alt={degree.alt}
              title="Degree certificate"
              subtitle="Computer science, Queen Mary University of London"
              href={degree.src}
            >
              <span className="vb-road-doc-img" aria-hidden="true">
                <Image src={degree.src} alt="" width={degree.width} height={degree.height} sizes="4rem" />
              </span>
              <span className="vb-road-doc-cap">View degree certificate</span>
            </DocumentViewer>
          }
        >
          <p className="vb-road-line">On a full Saudi government scholarship.</p>
        </RoadStop>

        <RoadStop
          id="story-now"
          side="up"
          when="18 Oct – 12 Nov 2026"
          place="Tuwaiq Academy"
          art={
            <ul className="vb-road-work" aria-label="Products I built at the bootcamp">
              {homeWork.map(({ id, use }) => {
                const project = projectById[id];
                return (
                  <li key={id}>
                    <JumpLink
                      className="vb-road-chip"
                      to={id}
                      style={{ "--chip": project.field, "--chip-ink": project.fieldInk } as CSSProperties}
                    >
                      <span className="vb-road-swatch" lang="ar" dir="rtl" aria-hidden="true">
                        {project.arabic}
                      </span>
                      <span className="vb-road-chip-text">
                        <strong>{project.name}</strong>
                        <span>{use}</span>
                      </span>
                    </JumpLink>
                  </li>
                );
              })}
            </ul>
          }
        >
          <p className="vb-road-line">AI Bootcamp using Meta tools. I built:</p>
        </RoadStop>

        <RoadStop kind="end" side="down" when="Since Aug 2026" place="Independent">
          <p className="vb-road-line">Building my own AI products toward launch, and open to a job in software or AI products.</p>
          <JumpLink className="vb-road-go" to="contact">
            Get in touch
          </JumpLink>
        </RoadStop>
      </RoadMap>

      <details className="vb-details vb-story-music">
        <summary className="vb-details-summary">What I listen to</summary>
        <div className="vb-details-body">
          <MusicShelf />
        </div>
      </details>
    </section>
  );
}
