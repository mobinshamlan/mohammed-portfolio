"use client";

import { useState } from "react";
import { publicUrl } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { Reveal } from "../reveal";
import { IPhone } from "./iphone";

/*
 * Nasser on the home page: his songs as he sees them in his dashboard, and
 * his site on a phone. He shows or hides a song; the site changes only when
 * he taps publish. Sample data, in his site's own look.
 */

const SONGS = [
  { id: "labas", title: "لا باس ياحبي", credit: "كلمات شامخ، ألحان ناصر" },
  { id: "tathakartak", title: "تذكرتك", credit: "كلمات وألحان ناصر" },
  { id: "taal", title: "تعال", credit: "كلمات مها، ألحان ناصر" },
] as const;

type SongId = (typeof SONGS)[number]["id"];
type Shown = Record<SongId, boolean>;

const FIRST: Shown = { labas: true, tathakartak: true, taal: true };

export function NasserProof() {
  const hydrated = useHydrated();
  const [draft, setDraft] = useState<Shown>(FIRST);
  const [live, setLive] = useState<Shown>(FIRST);
  const [version, setVersion] = useState(1);

  const pending = SONGS.filter((s) => draft[s.id] !== live[s.id]).length;

  function publish() {
    if (pending === 0) return;
    setLive(draft);
    setVersion((v) => v + 1);
  }

  return (
    <Reveal className="vb-np">
      <figure className="vb-np-stage" data-state={pending ? "draft" : "live"}>
        {/* His dashboard: the songs and one publish button. */}
        <div className="vb-np-edit" data-ui="">
          <p className="vb-np-label">Dashboard · sample</p>
          <ul className="vb-np-rows" lang="ar" dir="rtl">
            {SONGS.map((s) => (
              <li key={s.id} data-hidden={draft[s.id] ? undefined : "true"}>
                <span className="vb-np-title">{s.title}</span>
                <button
                  type="button"
                  className="vb-np-toggle"
                  disabled={!hydrated}
                  aria-pressed={draft[s.id]}
                  aria-label={`إظهار ${s.title}`}
                  onClick={() => setDraft({ ...draft, [s.id]: !draft[s.id] })}
                >
                  <span aria-hidden="true">{draft[s.id] ? "ظاهرة" : "مخفية"}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="vb-np-publish">
            <button
              type="button"
              className="vb-np-go"
              lang="ar"
              disabled={!hydrated}
              aria-disabled={pending === 0 ? true : undefined}
              aria-describedby="nasser-status"
              onClick={publish}
            >
              انشر
            </button>
            <p id="nasser-status" className="vb-np-status" role="status" aria-atomic="true">
              {pending ? `${pending} ${pending === 1 ? "change" : "changes"} not live` : `Live · v${version}`}
            </p>
          </div>
        </div>

        {/* His site, on his phone. */}
        <IPhone
          time="9:41"
          label="nassercomp.com"
          className="vb-np-phone"
          screenProps={{ className: "vb-np-screen" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- his signature, a small static PNG */}
          <img className="vb-np-sign" src={publicUrl("/images/projects/nasser/signature.png")} alt="" width={520} height={380} />
          <ul className="vb-np-songs" key={version} lang="ar" dir="rtl">
            {SONGS.filter((s) => live[s.id]).map((s) => (
              <li key={s.id}>
                <strong>{s.title}</strong>
                <span>{s.credit}</span>
              </li>
            ))}
          </ul>
        </IPhone>
      </figure>
    </Reveal>
  );
}
