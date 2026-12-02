"use client";

import { useEffect, useId, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { projectLogo } from "@/lib/projects";
import { Reveal } from "../reveal";
import { CallEndIcon, CallIcon, IPhone } from "./iphone";

function TextIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5h-8.5l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6.5A1.5 1.5 0 0 1 5 5Z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 3.5h3.2l1.6 4.3-2.1 1.4a11 11 0 0 0 7.1 7.1l1.4-2.1 4.3 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5Z" />
    </svg>
  );
}

function TorchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8 3h8v3l-2 3v12H10V9L8 6V3Z" />
      <circle cx="12" cy="13" r="1" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

/* The same news, two ways: the parent picks, per child and per topic. */
const ways = [
  {
    id: "text",
    label: "Text message",
    icon: <TextIcon />,
    ar: "ريم وصلت المدرسة الساعة ٧:٠٥ الصبح.",
    en: "Reem got to school at 7:05 this morning.",
  },
  {
    id: "call",
    label: "Phone call",
    icon: <PhoneIcon />,
    ar: "هلا، معك لولوة من طمّني. ريم وصلت المدرسة الساعة ٧:٠٥. تبين تسألين عن شي؟",
    en: "Hi, it’s Lulwa from Tammeni. Reem got to school at 7:05. Anything you want to ask?",
  },
] as const;

/**
 * Tammeni on the home page: the parent's rule for Reem's attendance news,
 * and the parent's iPhone at 7:06 showing how that news lands: a notification
 * on the lock screen, or Lulwa calling. Without JavaScript it shows the text.
 */
export function TammeniProof() {
  const hydrated = useHydrated();
  const [way, setWay] = useState<(typeof ways)[number]["id"]>("text");
  const [asked, setAsked] = useState(false);
  const [call, setCall] = useState({ ended: false, seconds: 0 });
  const id = useId();
  const shown = ways.find((w) => w.id === way) ?? ways[0];
  const onCall = shown.id === "call" && !call.ended;

  // The call's running time, as iOS shows it under the caller.
  useEffect(() => {
    if (!onCall) return;
    const timer = window.setInterval(() => setCall((c) => ({ ...c, seconds: c.seconds + 1 })), 1000);
    return () => window.clearInterval(timer);
  }, [onCall]);
  const clock = `${Math.floor(call.seconds / 60)}:${String(call.seconds % 60).padStart(2, "0")}`;

  function chooseWay(next: (typeof ways)[number]["id"]) {
    setWay(next);
    setAsked(false);
    setCall({ ended: false, seconds: 0 });
  }

  // Where the card sits above the phone, bring Lulwa's answer into view once asked.
  useEffect(() => {
    if (!asked || !window.matchMedia("(max-width: 899px)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`${id}-answer`)?.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
  }, [asked, id]);

  return (
    <Reveal className="pf-tammeni">
      <div className="pf-tammeni-stage" data-way={shown.id}>
        {/* The rule, as the parent set it in Tammeni. */}
        <fieldset className="pf-tm-rule" data-ui="" disabled={!hydrated}>
          <legend className="pf-tm-rule-head">
            <span className="pf-tm-rule-who">
              Reem
            </span>
            <span className="pf-tm-rule-what">Get an update when Reem arrives</span>
          </legend>
          <div className="pf-tm-methods">
            {ways.map((w) => (
              <label key={w.id}>
                <input type="radio" name={`${id}-way`} value={w.id} checked={way === w.id} onChange={() => chooseWay(w.id)} />
                <span>
                  {w.icon}
                  {w.label}
                </span>
              </label>
            ))}
          </div>
          {/* On a call the parent can ask back. The question sits right under
              the choice, so the next step is in reach; Lulwa answers on the phone. */}
          {shown.id === "call" ? (
            <div className="pf-tm-follow">
              <p className="pf-tm-ask">{asked ? "You asked Lulwa" : "Ask Lulwa on the call"}</p>
              <button
                type="button"
                aria-expanded={asked}
                aria-controls={`${id}-answer`}
                disabled={call.ended}
                onClick={() => setAsked((open) => !open)}
              >
                <span className="pf-tm-ar" lang="ar" dir="rtl">سجّلتوا ريم حاضرة؟</span>
                <span className="pf-tm-q-en">Was Reem marked present?</span>
              </button>
            </div>
          ) : null}
          <p className="pf-tm-rule-note">Sample family</p>
        </fieldset>

        {/* The parent's phone, one minute after the school marked Reem present. */}
        <IPhone
          time="7:06"
          carrier={shown.id === "text" ? "stc" : undefined}
          label={`The parent's phone · ${shown.label}`}
          className="pf-tm-phone"
          screenProps={{ className: "pf-tm-screen", "data-kind": shown.id }}
        >
          {shown.id === "text" ? (
            <div className="pf-tm-lock" key="text" role="status">
              <p className="pf-tm-clock" aria-hidden="true">
                <span className="pf-tm-date">Sunday 14 September</span>
                <span className="pf-tm-time">7:06</span>
              </p>
              <div className="pf-tm-banner">
                <span className="pf-tm-app" aria-hidden="true" lang="ar">
                  ط
                </span>
                <span className="pf-tm-banner-body">
                  <span className="pf-tm-banner-top">
                    <strong>Tammeni</strong>
                    <span>now</span>
                  </span>
                  <span className="pf-tm-ar" lang="ar" dir="rtl">
                    {shown.ar}
                  </span>
                  <span className="pf-tm-gloss">{shown.en}</span>
                </span>
              </div>
              <span className="pf-tm-corners" aria-hidden="true">
                <i>
                  <TorchIcon />
                </i>
                <i>
                  <CameraIcon />
                </i>
              </span>
            </div>
          ) : (
            <div
              className="pf-tm-call"
              key="call"
              data-asked={asked ? "true" : undefined}
              data-ended={call.ended ? "true" : undefined}
            >
              <div className="pf-tm-caller">
                <span className="pf-tm-ring" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small static image */}
                  <img className="pf-tm-avatar" src={projectLogo("tammeni")} alt="" width={48} height={48} />
                </span>
                <strong>Lulwa</strong>
                <span role="status">{call.ended ? "Call ended" : <>Tammeni · <span className="pf-tm-timer">{clock}</span></>}</span>
              </div>
              <div className="pf-tm-saying" role="status">
                <span className="pf-tm-wave" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="pf-tm-ar pf-tm-said" lang="ar" dir="rtl">
                  {shown.ar}
                </span>
                <p className="pf-tm-gloss">{shown.en}</p>
              </div>
              <div id={`${id}-answer`} className="pf-tm-answer" role="status">
                {asked ? (
                  <>
                    <p className="pf-tm-you">
                      <span className="vb-sr">You: </span>
                      <span className="pf-tm-ar" lang="ar" dir="rtl">سجّلتوا ريم حاضرة؟</span>
                    </p>
                    <p className="pf-tm-ar pf-tm-said" lang="ar" dir="rtl">لولوة: إيه، سجّلنا ريم حاضرة الساعة ٧:٠٥ الصبح.</p>
                    <p className="pf-tm-gloss" lang="en">Lulwa: Yes, Reem was marked present at 7:05 am.</p>
                  </>
                ) : null}
              </div>
              {/* The phone's own call button: End while Lulwa talks, then Call again. */}
              <div className="pf-ip-calls pf-tm-dock">
                {hydrated ? (
                  <button
                    type="button"
                    className={`pf-ip-call ${call.ended ? "pf-ip-call-go" : "pf-ip-call-end"}`}
                    onClick={() => {
                      setAsked(false);
                      setCall((c) => (c.ended ? { ended: false, seconds: 0 } : { ...c, ended: true }));
                    }}
                  >
                    <i>{call.ended ? <CallIcon /> : <CallEndIcon />}</i>
                    {call.ended ? "Call again" : "End call"}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </IPhone>
      </div>
    </Reveal>
  );
}
