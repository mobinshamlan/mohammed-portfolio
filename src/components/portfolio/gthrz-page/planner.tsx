"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { gthrzShots } from "@/lib/gthrz";
import { useHydrated } from "@/lib/use-hydrated";
import { DocumentViewer } from "../document-viewer";
import { CheckIcon, LockIcon, SparkIcon } from "./icons";

function PlusIcon() {
  return (
    <svg
      className="gzp-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 5.5v13M5.5 12h13" />
    </svg>
  );
}

type FieldKey =
  | "title"
  | "details"
  | "eventType"
  | "visibility"
  | "approvalRequired"
  | "capacityValue"
  | "dressCode"
  | "audience"
  | "bringItems";
/** One field's suggestion, or null when the planner isn't sure and leaves it blank. */
type Sample = {
  id: string;
  label: string;
  prompt: string;
  draft: Record<FieldKey, string | null>;
};

/** The New Event form's fields, in the app's order. Short ones pair up. */
const fields: { key: FieldKey; label: string; wide?: boolean }[] = [
  { key: "title", label: "Title", wide: true },
  { key: "details", label: "Description", wide: true },
  { key: "eventType", label: "Event type" },
  { key: "visibility", label: "Who can find it" },
  { key: "approvalRequired", label: "Guest approval" },
  { key: "capacityValue", label: "Guest limit" },
  { key: "dressCode", label: "Dress code" },
  { key: "audience", label: "Who it’s for" },
  { key: "bringItems", label: "Guests bring", wide: true },
];

/** Written in advance for this page, shaped like the planner's answers. Not real model output. */
const samples: Sample[] = [
  {
    id: "birthday",
    label: "birthday movie night",
    prompt: "Alex’s Birthday, 45 people, pizza, drinks and movie night",
    draft: {
      title: "Alex’s Birthday Movie Night",
      details: "Celebrate Alex’s birthday with pizza, drinks and a movie.",
      eventType: "Birthday",
      visibility: "Private",
      approvalRequired: null,
      capacityValue: "45 guests",
      dressCode: "Casual",
      audience: null,
      bringItems: "Snacks, blankets",
    },
  },
  {
    id: "dinner",
    label: "dinner with friends",
    prompt:
      "Dinner at my place for 8 close friends, formal, everyone brings a dish",
    draft: {
      title: "Dinner with Close Friends",
      details:
        "A formal dinner for close friends. Everyone brings a dish to share.",
      eventType: "Dinner",
      visibility: "Private",
      approvalRequired: "Not needed",
      capacityValue: "8 guests",
      dressCode: "Formal",
      audience: null,
      bringItems: "A dish to share",
    },
  },
  {
    id: "graduation",
    label: "graduation gathering",
    prompt:
      "Graduation gathering for Noura’s class, about 30 women, ask before joining",
    draft: {
      title: "Noura’s Class Graduation",
      details: "A gathering to celebrate Noura’s class graduating.",
      eventType: "Graduation",
      visibility: null,
      approvalRequired: "Host approves each guest",
      capacityValue: "30 guests",
      dressCode: "Smart casual",
      audience: "Women only",
      bringItems: null,
    },
  },
];

const shots = [
  { shot: gthrzShots.plannerStart, step: "Start" },
  { shot: gthrzShots.plannerPrompt, step: "Describe" },
  { shot: gthrzShots.plannerSuggestions, step: "Tap to use" },
];

const noneUsed = () => new Set<FieldKey>();

export function GthrzPlanner() {
  const hydrated = useHydrated();
  const [sampleId, setSampleId] = useState(samples[0].id);
  // Counts drafts, so "Draft again" replays the reveal. 0 means no draft yet.
  const [run, setRun] = useState(0);
  const [used, setUsed] = useState(noneUsed);
  const [announcement, setAnnouncement] = useState("");
  const card = useRef<HTMLDivElement>(null);

  const sample = samples.find((s) => s.id === sampleId) ?? samples[0];
  const drafted = run > 0;
  const offered = fields.filter((f) => sample.draft[f.key] !== null);
  const allUsed = offered.length > 0 && offered.every((f) => used.has(f.key));

  function pick(id: string) {
    if (id === sampleId) return;
    setSampleId(id);
    setUsed(noneUsed());
    if (drafted) {
      setRun(0);
      setAnnouncement("New sentence picked. Press Draft it.");
    }
  }

  function draft() {
    setRun((n) => n + 1);
    setUsed(noneUsed());
    setAnnouncement(
      `${offered.length} suggestions ready. Choose the ones to use.`,
    );
    // Stacked layout: the form sits below the button, so bring it into view.
    if (window.matchMedia("(max-width: 959px)").matches) {
      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      requestAnimationFrame(() =>
        card.current?.scrollIntoView({
          block: "start",
          behavior: still ? "auto" : "smooth",
        }),
      );
    }
  }

  function toggle(key: FieldKey, label: string) {
    const next = new Set(used);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setUsed(next);
    setAnnouncement(
      next.has(key) ? `Using ${label.toLowerCase()}.` : `${label} cleared.`,
    );
  }

  function toggleAll() {
    if (allUsed) {
      setUsed(noneUsed());
      setAnnouncement("All suggestions cleared.");
    } else {
      setUsed(new Set(offered.map((f) => f.key)));
      setAnnouncement(`Using all ${offered.length} suggestions.`);
    }
  }

  return (
    <section
      id="planner"
      className="gzp-section gzp-planner"
      aria-labelledby="planner-title"
    >
      <div className="gzp-pl">
        <div className="gzp-pl-ask">
          <p className="gzp-kicker">Smart Planner</p>
          <h2 id="planner-title" className="gzp-h2">
            <span>Describe your event.</span> <span>Get a first draft.</span>
          </h2>
          <p className="gzp-intro">
            One sentence in. The AI suggests the details; you pick what to keep.
          </p>
          <p className="gzp-pl-ask-title" id="pl-pick">
            Pick a sentence
          </p>
          <div
            className="gzp-pl-options"
            role="radiogroup"
            aria-labelledby="pl-pick"
          >
            {samples.map((s) => (
              <label key={s.id} className="gzp-pl-option">
                <input
                  type="radio"
                  name="gzp-planner-sample"
                  checked={s.id === sampleId}
                  disabled={!hydrated}
                  onChange={() => pick(s.id)}
                />
                <span>&ldquo;{s.prompt}&rdquo;</span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className={
              drafted ? "gzp-btn gzp-btn-quiet gzp-pl-go" : "gzp-btn gzp-pl-go"
            }
            disabled={!hydrated}
            onClick={draft}
          >
            <SparkIcon />
            {drafted ? "Draft again" : "Draft it"}
          </button>
          <p className="gzp-pl-note">
            Sample answers, written in advance. This page doesn&rsquo;t call the
            AI.
          </p>
        </div>

        <div
          ref={card}
          className="gzp-pl-card"
          data-drafted={drafted ? "" : undefined}
        >
          <p className="gzp-pl-card-head">
            New event
            <span>
              {drafted ? `${used.size} of ${offered.length} used` : "Empty"}
            </span>
          </p>

          <ul key={run} className="gzp-pl-fields" aria-label="Event form">
            {fields.map((f, i) => {
              const value = drafted ? sample.draft[f.key] : null;
              const on = used.has(f.key);
              return (
                <li
                  key={f.key}
                  data-wide={f.wide ? "" : undefined}
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className="gzp-pl-label" id={`pl-${f.key}`}>
                    {f.label}
                  </span>
                  {value === null ? (
                    <span className="gzp-pl-box" data-empty="">
                      {drafted ? "No suggestion" : null}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="gzp-pl-box"
                      aria-pressed={on}
                      aria-describedby={`pl-${f.key}`}
                      disabled={!hydrated}
                      onClick={() => toggle(f.key, f.label)}
                    >
                      <span className="gzp-pl-value">{value}</span>
                      <span className="gzp-pl-use" aria-hidden="true">
                        {on ? <CheckIcon /> : <PlusIcon />}
                        {on ? "Used" : "Use"}
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="gzp-pl-card-foot">
            <p>
              <LockIcon />
              You add the date, time and place yourself.
            </p>
            {drafted ? (
              <button
                type="button"
                className="gzp-mini gzp-pl-all"
                data-tone={allUsed ? undefined : "violet"}
                disabled={!hydrated}
                onClick={toggleAll}
              >
                {allUsed ? "Clear all" : "Use all"}
              </button>
            ) : null}
          </div>

          <p className="vb-sr" role="status" aria-live="polite">
            {announcement}
          </p>
        </div>
      </div>

      <div className="gzp-planner-app">
        <div className="gzp-planner-app-text">
          <p className="gzp-planner-app-title">The same steps in the app</p>
          <p className="gzp-pl-tech">
            Built with OpenAI (gpt-5-mini), called through a Supabase function.
          </p>
        </div>
        {/* Each screen is a button, so the phone scroll row needs no tab stop of its own. */}
        <ol
          className="gzp-planner-shots"
          aria-label="Smart Planner in the app, three screens"
        >
          {shots.map(({ shot, step }) => (
            <li key={step}>
              <DocumentViewer
                triggerClassName="vb-gallery-shot gzp-planner-shot"
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                title={`${step}: ${shot.caption} screen`}
                href={shot.src}
              >
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  sizes="(max-width: 699px) 11rem, (max-width: 959px) 30vw, 16rem"
                />
                <span className="gzp-planner-shot-label">{step}</span>
              </DocumentViewer>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
