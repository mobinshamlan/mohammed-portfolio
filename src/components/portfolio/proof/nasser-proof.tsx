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
        {/* His dashboard, as it looks at nassercomp.com/admin: his signature
            on top, the songs, and the bar with the publish button. */}
        <div className="vb-np-edit" data-ui="">
          <p className="vb-np-label">His dashboard · sample</p>
          <div className="vb-np-dash" lang="ar" dir="rtl">
            <p className="vb-np-top" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- his signature, a small static PNG */}
              <img src={publicUrl("/images/projects/nasser/signature.png")} alt="" width={520} height={380} />
              <span>عرض الموقع</span>
            </p>
            <p className="vb-np-h">الأغاني</p>
            <ul className="vb-np-rows">
              {SONGS.map((s) => (
                <li key={s.id} data-hidden={draft[s.id] ? undefined : "true"}>
                  <span className="vb-np-song">
                    <span className="vb-np-title">{s.title}</span>
                    <span className="vb-np-state">{draft[s.id] ? "ظاهرة" : "مخفية"}</span>
                  </span>
                  <label className="vb-np-toggle">
                    <input
                      type="checkbox"
                      disabled={!hydrated}
                      checked={!draft[s.id]}
                      onChange={() => setDraft({ ...draft, [s.id]: !draft[s.id] })}
                    />
                    مخفية من الموقع
                  </label>
                </li>
              ))}
            </ul>
            <div className="vb-np-publish">
              <p className="vb-np-status" role="status" aria-atomic="true">
                {pending ? "عندك تغييرات ما نُشرت" : version > 1 ? "نُشر" : "كل شي محفوظ"}
              </p>
              <button
                type="button"
                className="vb-np-go"
                disabled={!hydrated}
                aria-disabled={pending === 0 ? true : undefined}
                onClick={publish}
              >
                انشر التغييرات
              </button>
            </div>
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
