"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gthrzShots } from "@/lib/gthrz";
import { useHydrated } from "@/lib/use-hydrated";
import { DocumentViewer } from "../document-viewer";
import { CheckIcon, LockIcon, SparkIcon } from "./icons";

type Confidence = "high" | "medium" | "low";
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
/** One field as `smart-planner` returns it: a typed value, or null when confidence is low. */
type PlanValue = string | number | boolean | string[] | null;
type Suggestion = { value: PlanValue; confidence: Confidence; explanation: string };
type Decision = "waiting" | "accepted" | "dismissed";
type Sample = { id: string; label: string; prompt: string; output: Record<FieldKey, Suggestion> };

/** The draft form, in the order the app's New Event form shows these fields. */
const fields: { key: FieldKey; label: string; name: string; wide?: boolean }[] = [
  { key: "title", label: "Title", name: "title" },
  { key: "eventType", label: "Event type", name: "event type" },
  { key: "details", label: "About", name: "description", wide: true },
  { key: "visibility", label: "Who can join", name: "visibility" },
  { key: "approvalRequired", label: "Guest approval", name: "guest approval" },
  { key: "capacityValue", label: "Capacity", name: "capacity" },
  { key: "dressCode", label: "Dress code", name: "dress code" },
  { key: "audience", label: "Audience", name: "audience" },
  { key: "bringItems", label: "Bring", name: "bring list" },
];

const neverSuggested = ["Date & time", "Location", "Invite code", "Cover photo"];

const flow = ["Sentence", "Edge Function", "gpt-5-mini", "9 fields"];

const confidenceWords: Record<Confidence, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

/**
 * Written for this page to match the `smart-planner` output contract: lowercase
 * event types, booleans, integers, string arrays, and a null value whenever
 * confidence is low. Not real model output.
 */
const samples: Sample[] = [
  {
    id: "birthday",
    label: "Birthday movie night",
    prompt: "Alex’s Birthday, 45 people, pizza, drinks and movie night",
    output: {
      title: { value: "Alex’s Birthday Movie Night", confidence: "high", explanation: "Names the person and the plan from the request." },
      details: {
        value: "Celebrate Alex’s birthday with pizza, drinks and a movie night.",
        confidence: "medium",
        explanation: "A short guest-facing line built from the request.",
      },
      eventType: { value: "birthday", confidence: "high", explanation: "The request says it’s a birthday." },
      visibility: { value: "private", confidence: "medium", explanation: "Birthdays are usually for invited friends." },
      approvalRequired: { value: null, confidence: "low", explanation: "The request doesn’t say whether to screen guests." },
      capacityValue: { value: 45, confidence: "high", explanation: "The request says 45 people." },
      dressCode: { value: "Casual", confidence: "medium", explanation: "A movie night usually means relaxed clothes." },
      audience: { value: null, confidence: "low", explanation: "The request doesn’t say who is coming." },
      bringItems: { value: ["Snacks", "Blankets"], confidence: "medium", explanation: "Pizza and drinks are covered; these suit a movie night." },
    },
  },
  {
    id: "dinner",
    label: "Small dinner",
    prompt: "Dinner at my place for 8 close friends, formal, everyone brings a dish",
    output: {
      title: { value: "Dinner with Close Friends", confidence: "medium", explanation: "A plain title from the request." },
      details: {
        value: "A formal dinner for close friends. Everyone brings a dish to share.",
        confidence: "medium",
        explanation: "Keeps the details the host gave.",
      },
      eventType: { value: "dinner", confidence: "high", explanation: "The request says dinner." },
      visibility: { value: "private", confidence: "high", explanation: "It’s for close friends at home." },
      approvalRequired: { value: false, confidence: "medium", explanation: "The host already knows everyone invited." },
      capacityValue: { value: 8, confidence: "high", explanation: "The request says 8 friends." },
      dressCode: { value: "Formal", confidence: "high", explanation: "The request says formal." },
      audience: { value: null, confidence: "low", explanation: "The request doesn’t say who is coming." },
      bringItems: { value: ["A dish to share"], confidence: "high", explanation: "The request says everyone brings a dish." },
    },
  },
  {
    id: "graduation",
    label: "Graduation gathering",
    prompt: "Graduation gathering for Noura’s class, around 30 women, ask before joining",
    output: {
      title: { value: "Noura’s Class Graduation", confidence: "high", explanation: "Names the class and the occasion." },
      details: {
        value: "A gathering to celebrate Noura’s class graduating.",
        confidence: "medium",
        explanation: "A short guest-facing line built from the request.",
      },
      eventType: { value: "graduation", confidence: "high", explanation: "The request says graduation." },
      visibility: { value: null, confidence: "low", explanation: "The request doesn’t say who should find it." },
      approvalRequired: { value: true, confidence: "high", explanation: "The request says to ask before joining." },
      capacityValue: { value: 30, confidence: "medium", explanation: "The request says around 30." },
      dressCode: { value: "Smart casual", confidence: "medium", explanation: "A common choice for a graduation gathering." },
      audience: { value: "Women only", confidence: "high", explanation: "The request says 30 women." },
      bringItems: { value: null, confidence: "low", explanation: "Nothing in the request points to shared items." },
    },
  },
];

const typeNames: Record<string, string> = {
  party: "Party",
  rave: "Rave",
  gathering: "Gathering",
  birthday: "Birthday",
  dinner: "Dinner",
  wedding: "Wedding",
  graduation: "Graduation",
};

/** How the app's form shows each typed value. */
function shown(key: FieldKey, value: PlanValue) {
  if (value === null) return "";
  if (key === "eventType") return typeNames[String(value)] ?? String(value);
  if (key === "visibility") return value === "private" ? "Private" : "Public";
  if (key === "approvalRequired") return value ? "Manual approval" : "Auto approve";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

const waitingAll = (): Record<FieldKey, Decision> =>
  Object.fromEntries(fields.map((f) => [f.key, "waiting"])) as Record<FieldKey, Decision>;

const shots = [
  { shot: gthrzShots.plannerStart, step: "Start" },
  { shot: gthrzShots.plannerPrompt, step: "Describe" },
  { shot: gthrzShots.plannerSuggestions, step: "Review" },
];

export function GthrzPlanner() {
  const hydrated = useHydrated();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [generated, setGenerated] = useState(false);
  const [decisions, setDecisions] = useState<Record<FieldKey, Decision>>(waitingAll);
  const [announcement, setAnnouncement] = useState("");
  const output = useRef<HTMLDivElement>(null);
  const draft = useRef<HTMLDivElement>(null);
  const goButton = useRef<HTMLButtonElement>(null);
  // "Start over" removes itself, so focus moves to Generate once the reset is on screen.
  const [resets, setResets] = useState(0);
  // Keep and Dismiss swap places with Undo, so focus follows to the button that replaced them.
  const actionButtons = useRef(new Map<string, HTMLButtonElement>());
  const [focusNext, setFocusNext] = useState<{ key: FieldKey; to: "keep" | "undo"; n: number } | null>(null);
  const allButton = useRef<HTMLButtonElement>(null);
  // Fields that "Keep all" moved from waiting to kept: the only ones "Undo all" reverts.
  const [keptByAll, setKeptByAll] = useState<FieldKey[]>([]);

  useEffect(() => {
    if (focusNext) actionButtons.current.get(`${focusNext.key}-${focusNext.to}`)?.focus();
  }, [focusNext]);

  useEffect(() => {
    if (resets > 0) goButton.current?.focus();
  }, [resets]);

  const actionRef = (key: FieldKey, to: "keep" | "undo") => (node: HTMLButtonElement | null) => {
    if (node) actionButtons.current.set(`${key}-${to}`, node);
    else actionButtons.current.delete(`${key}-${to}`);
  };

  const sample = samples.find((s) => s.id === sampleId) ?? samples[0];
  const counts = { accepted: 0, dismissed: 0, waiting: 0, none: 0 };
  for (const f of fields) {
    if (sample.output[f.key].value === null) counts.none += 1;
    else counts[decisions[f.key]] += 1;
  }

  const kept = generated
    ? fields.filter((f) => sample.output[f.key].value !== null && decisions[f.key] === "accepted")
    : [];

  const offeredFor = (s: Sample) => fields.filter((f) => s.output[f.key].value !== null).length;
  const offered = offeredFor(sample);
  const canUndoAll = counts.waiting === 0 && keptByAll.length > 0;

  function pick(id: string) {
    if (id === sampleId) return;
    const next = samples.find((s) => s.id === id) ?? samples[0];
    setSampleId(id);
    setDecisions(waitingAll());
    setKeptByAll([]);
    // After Generate, switching the sentence shows that sentence's output.
    setAnnouncement(generated ? `${offeredFor(next)} new suggestions for ${next.label.toLowerCase()}.` : "");
  }

  function generate() {
    setGenerated(true);
    setDecisions(waitingAll());
    setKeptByAll([]);
    setAnnouncement(`${offered} suggestions ready. Nothing is used until you keep it.`);
    // Stacked layout: the draft and results sit below the button, so bring them into view.
    if (window.matchMedia("(max-width: 959px)").matches) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = draft.current ?? output.current;
      requestAnimationFrame(() => target?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }));
    }
  }

  function decide(key: FieldKey, next: Decision) {
    const field = fields.find((f) => f.key === key);
    const value = shown(key, sample.output[key].value);
    setDecisions((d) => ({ ...d, [key]: next }));
    setKeptByAll((k) => k.filter((x) => x !== key));
    setFocusNext((f) => ({ key, to: next === "waiting" ? "keep" : "undo", n: (f?.n ?? 0) + 1 }));
    if (!field) return;
    setAnnouncement(
      next === "accepted"
        ? `Kept suggested ${field.name}: ${value}.`
        : next === "dismissed"
          ? `Dismissed suggested ${field.name}. The field stays empty.`
          : `Suggested ${field.name} is back for review.`,
    );
  }

  // One button: "Keep all" while anything waits, then "Undo all", which reverts
  // only what "Keep all" kept. It stays the same element, so focus stays on it.
  function decideAll() {
    if (counts.waiting > 0) {
      const waiting = fields
        .filter((f) => sample.output[f.key].value !== null && decisions[f.key] === "waiting")
        .map((f) => f.key);
      setDecisions((d) => {
        const next = { ...d };
        for (const key of waiting) next[key] = "accepted";
        return next;
      });
      setKeptByAll((k) => [...k, ...waiting.filter((key) => !k.includes(key))]);
      setAnnouncement(`Kept all ${waiting.length} suggestions.`);
    } else if (keptByAll.length > 0) {
      const n = keptByAll.length;
      setDecisions((d) => {
        const next = { ...d };
        for (const key of keptByAll) next[key] = "waiting";
        return next;
      });
      setKeptByAll([]);
      setAnnouncement(`${n} suggestions are back for review.`);
    }
    allButton.current?.focus();
  }

  function reset() {
    setGenerated(false);
    setDecisions(waitingAll());
    setKeptByAll([]);
    setAnnouncement("Draft cleared.");
    setResets((n) => n + 1);
  }

  return (
    <section id="planner" className="gzp-section gzp-planner" aria-labelledby="planner-title">
      <div className="gzp-planner-head">
        <p className="gzp-kicker">Smart Planner</p>
        <h2 id="planner-title" className="gzp-h2">
          Describe the event. AI drafts the form.
        </h2>
        <ol className="gzp-pl-flow" aria-label="How a draft is made">
          {flow.map((step) => (
            <li key={step}>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="gzp-panel gzp-pl" data-ui="">
        <div className="gzp-pl-input">
          <p className="gzp-pl-step" id="pl-step-1">
            <span className="gzp-pl-num">1</span>
            Pick a sentence
          </p>
          <div className="gzp-pl-options" role="radiogroup" aria-labelledby="pl-step-1">
            {samples.map((s) => (
              <label key={s.id} className="gzp-pl-option">
                <input
                  type="radio"
                  name="gzp-planner-sample"
                  checked={s.id === sampleId}
                  disabled={!hydrated}
                  onChange={() => pick(s.id)}
                />
                <span>
                  <span className="gzp-pl-quote">&ldquo;{s.prompt}&rdquo;</span>
                </span>
              </label>
            ))}
          </div>

          <p className="gzp-pl-step">
            <span className="gzp-pl-num">2</span>
            Generate
          </p>
          <button
            ref={goButton}
            type="button"
            className={generated ? "gzp-btn gzp-btn-quiet gzp-pl-go" : "gzp-btn gzp-pl-go"}
            disabled={!hydrated}
            onClick={generate}
          >
            <SparkIcon />
            {generated ? "Generate again" : "Generate suggestions"}
          </button>
          <p className="gzp-pl-sample">
            <span className="gzp-pl-sample-tag">Sample</span>
            Pre-written output in the function&rsquo;s real format. No AI request is made.
          </p>
        </div>

        {/* Fills in as suggestions are kept. Under Generate on desktop, above the list on phones. */}
        <div ref={draft} className="gzp-pl-draft">
          <p className="gzp-pl-draft-head">
            Your draft
            {generated ? (
              <span className="gzp-pl-draft-count">
                {kept.length} / {offered}
                <span className="vb-sr"> suggestions kept</span>
              </span>
            ) : null}
          </p>
          {kept.length > 0 ? (
            <dl className="gzp-pl-draft-list">
              {kept.map((f) => (
                <div key={f.key} data-wide={f.wide ? "" : undefined}>
                  <dt>{f.label}</dt>
                  <dd>{shown(f.key, sample.output[f.key].value)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="gzp-pl-draft-empty">Kept suggestions appear here.</p>
          )}
          <div className="gzp-pl-never">
            <p>
              <LockIcon />
              Added by the host, never suggested
            </p>
            <ul aria-label="Fields the planner never suggests">
              {neverSuggested.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>

        <div ref={output} className="gzp-pl-output">
          <p className="gzp-pl-step">
            <span className="gzp-pl-num">3</span>
            Keep what you like
            {generated ? (
              <span className="gzp-pl-tally">
                {/* Kept shows only in the stacked layout, where the draft card scrolls away. */}
                <span>
                  <span className="gzp-pl-tally-kept">
                    Kept {kept.length} / {offered}
                    <span aria-hidden="true">{" · "}</span>
                  </span>
                  <span className="gzp-pl-tally-dismissed">
                    {counts.dismissed} dismissed
                    <span aria-hidden="true">{" · "}</span>
                  </span>
                  {counts.waiting} to decide
                </span>
                {counts.waiting > 0 || canUndoAll ? (
                  <button
                    ref={allButton}
                    type="button"
                    className="gzp-mini gzp-pl-all"
                    data-tone={counts.waiting > 0 ? "violet" : undefined}
                    disabled={!hydrated}
                    onClick={decideAll}
                  >
                    {counts.waiting > 0 ? "Keep all" : "Undo all"}
                  </button>
                ) : null}
              </span>
            ) : null}
          </p>

          {generated ? (
            <ul className="gzp-pl-list">
              {fields.map((f) => {
                const s = sample.output[f.key];
                const none = s.value === null;
                const decision = none ? "none" : decisions[f.key];
                return (
                  <li key={`${sampleId}-${f.key}`} className="gzp-pl-row" data-state={decision}>
                    <span className="gzp-pl-label">{f.label}</span>
                    <span className="gzp-pl-value">
                      {none ? (
                        "No suggestion: not sure, so left blank"
                      ) : (
                        <>
                          <strong>{shown(f.key, s.value)}</strong>
                          <span className="gzp-pl-conf" data-conf={s.confidence}>
                            {confidenceWords[s.confidence]}
                          </span>
                        </>
                      )}
                    </span>
                    <span className="gzp-pl-actions">
                      {decision === "waiting" ? (
                        <>
                          <button
                            ref={actionRef(f.key, "keep")}
                            type="button"
                            className="gzp-mini gzp-pl-keep"
                            disabled={!hydrated}
                            onClick={() => decide(f.key, "accepted")}
                          >
                            Keep<span className="vb-sr"> suggested {f.name}</span>
                          </button>
                          <button
                            type="button"
                            className="gzp-mini"
                            disabled={!hydrated}
                            onClick={() => decide(f.key, "dismissed")}
                          >
                            Dismiss<span className="vb-sr"> suggested {f.name}</span>
                          </button>
                        </>
                      ) : decision === "none" ? null : (
                        <>
                          <span className="gzp-pl-done">
                            {decision === "accepted" ? (
                              <>
                                <CheckIcon /> Kept
                              </>
                            ) : (
                              "Dismissed"
                            )}
                          </span>
                          <button
                            ref={actionRef(f.key, "undo")}
                            type="button"
                            className="gzp-pl-undo"
                            disabled={!hydrated}
                            onClick={() => decide(f.key, "waiting")}
                          >
                            Undo<span className="vb-sr"> for {f.name}</span>
                          </button>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="gzp-pl-empty">
              <p className="gzp-pl-empty-hint">
                <span className="gzp-pl-arrow" aria-hidden="true" />
                Press Generate to fill these
              </p>
              {/* A faint preview of the result: one row per field, a bar where the value goes. */}
              <ul className="gzp-pl-ghost" aria-label={`${fields.length} form fields, empty until you generate`}>
                {fields.map((f) => (
                  <li key={f.key}>
                    <span className="gzp-pl-label">{f.label}</span>
                    <span className="gzp-pl-ghost-bar" data-wide={f.wide ? "" : undefined} aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {generated ? (
            <p className="gzp-pl-note gzp-pl-conf-note">
              Confidence comes from the function&rsquo;s output; the app shows the suggestion only.
            </p>
          ) : null}

          <p className="vb-sr" role="status" aria-live="polite">
            {announcement}
          </p>
        </div>

        {/* After the results on phones; under the draft on desktop. */}
        {generated ? (
          <div className="gzp-pl-session gzp-pl-foot">
            <button type="button" className="gzp-reset" onClick={reset} disabled={!hydrated}>
              Start over
            </button>
            <details className="gzp-planner-json">
              <summary>See the JSON</summary>
              <pre tabIndex={0}>
                <code>{JSON.stringify(sample.output, null, 2)}</code>
              </pre>
            </details>
          </div>
        ) : null}
      </div>

      <div className="gzp-planner-app">
        <p className="gzp-planner-app-title">The same steps in the app</p>
        {/* Each screen is a button, so the phone scroll row needs no tab stop of its own. */}
        <ol className="gzp-planner-shots" aria-label="Smart Planner in the app, three screens">
          {shots.map(({ shot, step }, index) => (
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
                  sizes="(max-width: 699px) 13rem, (max-width: 1279px) 30vw, 24rem"
                />
                <span className="gzp-planner-shot-label">
                  {index + 1} · {step}
                </span>
              </DocumentViewer>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
