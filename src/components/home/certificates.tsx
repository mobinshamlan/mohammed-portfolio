"use client";

import { useRef, useState, type CSSProperties } from "react";
import { certificates, frames, furniture, type Certificate, type Spot } from "@/lib/certificates";
import type { Crop } from "@/lib/pictures";
import { Picture } from "./picture";
import { Tops } from "./tops";

/** The ids are older section links that still have to land here. */
const road = [
  { id: "story-home", place: "Brighton", stretch: 70, text: "Six months of English, at two colleges." },
  { place: "London", stretch: 150, text: "A foundation year at Kaplan, to get ready for university." },
  { id: "journey", place: "Queen Mary", stretch: 62, text: "BSc Computer Science, on a full Saudi government scholarship." },
  { id: "story-now", place: "Tuwaiq", stretch: 125, text: "AI Bootcamp, 2026. I built four products there." },
];

function hang(wide: Spot, phone?: Spot) {
  const vw = (value?: number) => (value === undefined ? undefined : `${value}vw`);
  return {
    "--l": vw(wide.left),
    "--w": vw(wide.width),
    "--t": vw(wide.top),
    "--b": vw(wide.bottom),
    "--pl": vw(phone?.left),
    "--pw": vw(phone?.width),
    "--pt": vw(phone?.top),
    "--pb": vw(phone?.bottom),
  } as CSSProperties;
}

const part = (value: number) => `${value * 100}%`;
const paper = ([left, top, width, height]: Crop) => ({ left: part(left), top: part(top), width: part(width), height: part(height) });

/** Mismatched frames, some standing on furniture, over the road that led here. */
export function Certificates() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Certificate | null>(null);

  function show(certificate: Certificate) {
    setOpen(certificate);
    dialog.current?.showModal();
  }

  return (
    <section className="ms-hung" id="certificates">
      <Tops title="Certificates" fact="2022 to 2026" hint="tap one" />
      <div className="ms-walls">
        {furniture.map(({ picture, wide, phone }) => (
          <div key={picture} className={phone ? "ms-prop" : "ms-prop ms-away"} style={hang(wide, phone)}>
            <Picture name={picture} sizes="(max-width: 760px) 62vw, 34vw" lazy />
          </div>
        ))}
        {certificates.map((certificate) => {
          const { picture, name, from, frame, wide, phone } = certificate;
          return (
            <button
              key={picture}
              type="button"
              className="ms-frame"
              data-frame={frame}
              data-standing={wide.bottom === undefined ? undefined : ""}
              style={hang(wide, phone)}
              aria-haspopup="dialog"
              onClick={() => show(certificate)}
            >
              <i>
                <Picture name={frame} sizes={`(max-width: 760px) ${phone.width}vw, ${wide.width}vw`} lazy />
                <span style={paper(frames[frame])}>
                  <Picture name={picture} sizes={`(max-width: 760px) ${phone.width}vw, ${wide.width}vw`} lazy />
                </span>
              </i>
              <em>
                <b>{name}</b>
                <small>{from}</small>
              </em>
            </button>
          );
        })}
      </div>

      <ol className="ms-road" id="about" aria-label="How I got here">
        {road.map(({ id, place, stretch, text }) => (
          <li key={place} id={id} style={{ "--s": `${stretch}%` } as CSSProperties}>
            <b>{place}</b>
            {text}
          </li>
        ))}
      </ol>

      <dialog
        ref={dialog}
        className="ms-dialog"
        aria-labelledby="certificate-title"
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        {open && <Picture key={open.picture} name={open.picture} sizes="1080px" alt={`${open.name} certificate`} />}
        <div>
          <p id="certificate-title">{open && `${open.name}. ${open.from}`}</p>
          <a href={open?.original} target="_blank" rel="noopener">
            Open full size
            <span className="ms-sr"> (opens in a new tab)</span>
          </a>
          <button type="button" className="ms-shoe" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </section>
  );
}
