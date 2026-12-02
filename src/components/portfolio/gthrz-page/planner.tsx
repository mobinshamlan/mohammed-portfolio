"use client";

import Image from "next/image";
import { useState } from "react";
import { gthrzShots } from "@/lib/gthrz";
import { useHydrated } from "@/lib/use-hydrated";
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
type Suggestion = { value: string; confidence: Confidence; explanation: string };
type Decision = "waiting" | "accepted" | "dismissed";
type Sample = { id: string; label: string; prompt: string; output: Record<FieldKey, Suggestion> };

const PROMPT_LIMIT = 300;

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

const confidenceWords: Record<Confidence, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

/** Written for this page in the shape `smart-planner` returns. Not real model output. */
const samples: Sample[] = [
  {
    id: "birthday",
    label: "Birthday movie night",
    prompt: "Alex's Birthday, 45 people, pizza, drinks and movie night",
    output: {
      title: { value: "Alex's Birthday Movie Night", confidence: "high", explanation: "Names the person and the plan from your sentence." },
      details: {
        value: "Celebrate Alex's birthday with pizza, drinks and a movie night.",
        confidence: "medium",
        explanation: "One line built from what you listed.",
      },
      eventType: { value: "Birthday", confidence: "high", explanation: "You wrote \"Birthday\"." },
      visibility: { value: "Private", confidence: "medium", explanation: "Birthdays are usually for invited friends." },
      approvalRequired: { value: "Not required", confidence: "low", explanation: "A private event already needs the invite code." },
      capacityValue: { value: "45", confidence: "high", explanation: "You wrote 45 people." },
      dressCode: { value: "Casual", confidence: "medium", explanation: "A movie night at home sounds relaxed." },
      audience: { value: "Mixed", confidence: "low", explanation: "Your sentence doesn't say, so this is a guess." },
      bringItems: { value: "Snacks, Blankets", confidence: "low", explanation: "Pizza and drinks are covered; these fit a movie night." },
    },
  },
  {
    id: "dinner",
    label: "Small dinner",
    prompt: "Dinner at my place for 8 close friends, formal, everyone brings a dish",
    output: {
      title: { value: "Dinner with Close Friends", confidence: "medium", explanation: "A plain title from your sentence." },
      details: {
        value: "A formal dinner at home for close friends. Everyone brings a dish to share.",
        confidence: "medium",
        explanation: "Keeps the details you gave.",
      },
      eventType: { value: "Dinner", confidence: "high", explanation: "You wrote \"Dinner\"." },
      visibility: { value: "Private", confidence: "high", explanation: "It's at your place, for close friends." },
      approvalRequired: { value: "Not required", confidence: "medium", explanation: "You know everyone on the list." },
      capacityValue: { value: "8", confidence: "high", explanation: "You wrote 8 friends." },
      dressCode: { value: "Formal", confidence: "high", explanation: "You wrote \"formal\"." },
      audience: { value: "Mixed", confidence: "low", explanation: "Your sentence doesn't say, so this is a guess." },
      bringItems: { value: "A dish to share", confidence: "high", explanation: "You wrote that everyone brings a dish." },
    },
  },
  {
    id: "graduation",
    label: "Graduation gathering",
    prompt: "Graduation gathering for Noura's class, around 30 women, ask before joining",
    output: {
      title: { value: "Noura's Class Graduation", confidence: "high", explanation: "Names the class and the occasion." },
      details: {
        value: "A gathering to celebrate Noura's class graduating.",
        confidence: "medium",
        explanation: "One line built from your sentence.",
      },
      eventType: { value: "Graduation", confidence: "high", explanation: "You wrote \"Graduation\"." },
      visibility: { value: "Public", confidence: "low", explanation: "Open to the class, with requests checked by you." },
      approvalRequired: { value: "Required", confidence: "high", explanation: "You wrote \"ask before joining\"." },
      capacityValue: { value: "30", confidence: "medium", explanation: "You wrote around 30." },
      dressCode: { value: "Smart casual", confidence: "low", explanation: "A common choice for a graduation." },
      audience: { value: "Women only", confidence: "high", explanation: "You wrote 30 women." },
      bringItems: { value: "Flowers, A card", confidence: "low", explanation: "Small things guests often bring to a graduation." },
    },
  },
];

const waitingAll = (): Record<FieldKey, Decision> =>
  Object.fromEntries(fields.map((f) => [f.key, "waiting"])) as Record<FieldKey, Decision>;

const shots = [
  { shot: gthrzShots.plannerStart, step: "Start", note: "The planner sits at the top of New Event." },
  { shot: gthrzShots.plannerPrompt, step: "Describe", note: "One sentence, up to 300 characters." },
  { shot: gthrzShots.plannerSuggestions, step: "Review", note: "Each suggestion waits under its field." },
];

export function GthrzPlanner() {
  const hydrated = useHydrated();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [generated, setGenerated] = useState(false);
  const [decisions, setDecisions] = useState<Record<FieldKey, Decision>>(waitingAll);
  const [announcement, setAnnouncement] = useState("");

  const sample = samples.find((s) => s.id === sampleId) ?? samples[0];
  const counts = { accepted: 0, dismissed: 0, waiting: 0 };
  for (const f of fields) counts[decisions[f.key]] += 1;

  function pick(id: string) {
    if (id === sampleId) return;
    setSampleId(id);
    setGenerated(false);
    setDecisions(waitingAll());
    setAnnouncement("");
  }

  function generate() {
    setGenerated(true);
    setDecisions(waitingAll());
    setAnnouncement(`${fields.length} suggestions ready. Nothing is filled in until you accept one.`);
  }

  function decide(key: FieldKey, next: Decision) {
    const field = fields.find((f) => f.key === key);
    const value = sample.output[key].value;
    setDecisions((d) => ({ ...d, [key]: next }));
    if (!field) return;
    setAnnouncement(
      next === "accepted"
        ? `Accepted suggested ${field.name}: ${value}.`
        : next === "dismissed"
          ? `Dismissed suggested ${field.name}. The field stays empty.`
          : `Suggested ${field.name} is back for review.`,
    );
  }

  function reset() {
    setGenerated(false);
    setDecisions(waitingAll());
    setAnnouncement("Draft cleared.");
  }

  return (
    <section id="planner" className="gzp-section gzp-planner" aria-labelledby="planner-title">
      <div className="gzp-planner-head">
        <p className="gzp-kicker">Smart Planner</p>
        <h2 id="planner-title" className="gzp-h2">
          Describe the evening. Keep the suggestions you want.
        </h2>
        <p className="gzp-intro">
          The host writes one sentence. A Supabase Edge Function sends it to OpenAI&rsquo;s gpt-5-mini and gets back a
          suggestion for each form field. The host accepts or dismisses each one; nothing is applied on its own.
        </p>
      </div>

      <div className="gzp-planner-grid">
        <div className="gzp-panel gzp-planner-ask">
          <p className="gzp-panel-head">
            <SparkIcon />
            <span>Describe your event</span>
            <span className="gzp-sample">Sample</span>
          </p>

          <div className="gzp-planner-prompts" role="group" aria-label="Sample sentences">
            {samples.map((s) => (
              <button
                key={s.id}
                type="button"
                className="gzp-planner-prompt-btn"
                aria-pressed={s.id === sampleId}
                disabled={!hydrated}
                onClick={() => pick(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="gzp-planner-box">
            <p className="gzp-planner-box-text">{sample.prompt}</p>
            <p className="gzp-planner-box-count">
              {sample.prompt.length} / {PROMPT_LIMIT}
              <span className="vb-sr"> characters</span>
            </p>
          </div>

          <button type="button" className="gzp-btn gzp-planner-go" disabled={!hydrated} onClick={generate}>
            <SparkIcon />
            {generated ? "Generate again" : "Generate suggestions"}
          </button>

          <p className="gzp-planner-note">
            Sample output written for this page in the shape the function returns; nothing is sent to an AI.
          </p>

          <div className="gzp-planner-never">
            <p className="gzp-planner-never-title">
              <LockIcon />
              Never suggested
            </p>
            <ul aria-label="Fields the planner never suggests">
              {neverSuggested.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            <p className="gzp-planner-never-hint">The host fills these. The function&rsquo;s instructions forbid them.</p>
          </div>
        </div>

        <div className="gzp-panel gzp-planner-form">
          <p className="gzp-panel-head">
            <span>New event · draft</span>
            <span className="gzp-panel-sub">
              {generated
                ? `${counts.accepted} kept · ${counts.dismissed} dismissed · ${counts.waiting} waiting`
                : "Empty until you generate. Suggestions never overwrite what the host typed."}
            </span>
          </p>

          <ul className="gzp-planner-fields">
            {fields.map((f) => {
              const s = sample.output[f.key];
              const decision = generated ? decisions[f.key] : "waiting";
              const filled = generated && decision === "accepted";
              return (
                <li key={f.key} className="gzp-planner-field" data-wide={f.wide || undefined} data-state={generated ? decision : "empty"}>
                  <p className="gzp-planner-label">{f.label}</p>
                  <p className="gzp-planner-value" data-empty={!filled || undefined}>
                    {filled ? (
                      s.value
                    ) : (
                      <span>
                        Empty<span className="vb-sr"> {f.label}</span>
                      </span>
                    )}
                  </p>

                  {generated && decision === "waiting" ? (
                    <div className="gzp-planner-suggest" key={`${sampleId}-${f.key}`}>
                      <p className="gzp-planner-suggest-line">
                        <SparkIcon />
                        <span>
                          Suggested: <strong>{s.value}</strong>
                        </span>
                      </p>
                      <p className="gzp-planner-why">
                        <span className="gzp-planner-conf" data-conf={s.confidence}>
                          {confidenceWords[s.confidence]}
                        </span>{" "}
                        {s.explanation}
                      </p>
                      <div className="gzp-planner-actions">
                        <button
                          type="button"
                          className="gzp-mini gzp-planner-act"
                          data-tone="violet"
                          disabled={!hydrated}
                          onClick={() => decide(f.key, "accepted")}
                        >
                          Accept<span className="vb-sr"> suggested {f.name}</span>
                        </button>
                        <button
                          type="button"
                          className="gzp-mini gzp-planner-act"
                          disabled={!hydrated}
                          onClick={() => decide(f.key, "dismissed")}
                        >
                          Dismiss<span className="vb-sr"> suggested {f.name}</span>
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {generated && decision !== "waiting" ? (
                    <p className="gzp-planner-done">
                      {decision === "accepted" ? (
                        <>
                          <CheckIcon /> Suggestion used
                        </>
                      ) : (
                        "Suggestion dismissed"
                      )}
                      <button
                        type="button"
                        className="gzp-planner-undo"
                        disabled={!hydrated}
                        onClick={() => decide(f.key, "waiting")}
                      >
                        Undo<span className="vb-sr"> for {f.name}</span>
                      </button>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {generated ? (
            <button type="button" className="gzp-reset" onClick={reset} disabled={!hydrated}>
              Start over
            </button>
          ) : null}

          <p className="vb-sr" role="status" aria-live="polite">
            {announcement}
          </p>
        </div>
      </div>

      <div className="gzp-planner-app">
        <p className="gzp-planner-app-title">In the app</p>
        <ol className="gzp-planner-shots">
          {shots.map(({ shot, step, note }, index) => (
            <li key={step}>
              <figure>
                <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 900px) 30vw, 90vw" />
                <figcaption>
                  <strong>
                    {index + 1} · {step}
                  </strong>
                  <span>{note}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
