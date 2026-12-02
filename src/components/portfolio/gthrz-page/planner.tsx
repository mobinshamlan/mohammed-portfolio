"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { gthrzShots } from "@/lib/gthrz";
import { useHydrated } from "@/lib/use-hydrated";
import { DocumentViewer } from "../document-viewer";
import { IPhone } from "../proof/iphone";
import { SparkIcon } from "./icons";

/* ---------- Small icons for the drawn form ---------- */

function XIcon() {
  return (
    <svg
      className="gzp-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m7 7 10 10M17 7 7 17" />
    </svg>
  );
}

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

function BackIcon() {
  return (
    <svg
      className="gzp-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      className="gzp-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="5.5" width="16" height="14" rx="2.5" />
      <path d="M8 3.5v4M16 3.5v4M4 10h16" />
    </svg>
  );
}

function PlaceIcon() {
  return (
    <svg
      className="gzp-icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 20.5s-6-5.4-6-10.2a6 6 0 0 1 12 0c0 4.8-6 10.2-6 10.2Z" />
      <circle cx="12" cy="10.3" r="2.2" />
    </svg>
  );
}

/* ---------- The app's form, its options and the sample plans ---------- */

const eventTypes = [
  ["party", "Party"],
  ["rave", "Rave"],
  ["gathering", "Gathering"],
  ["birthday", "Birthday"],
  ["dinner", "Dinner"],
  ["wedding", "Wedding"],
  ["graduation", "Graduation"],
] as const;
type EventType = (typeof eventTypes)[number][0];

const guestTypes = ["Men only", "Mixed", "Women only"] as const;

type Form = {
  eventType: EventType | null;
  title: string;
  details: string;
  visibility: "private" | "public";
  approvalRequired: boolean;
  capacityValue: number | null;
  dressCode: string;
  audience: string;
  bringItems: string[];
};

/** The app's starting values for a new event. */
const blankForm: Form = {
  eventType: null,
  title: "",
  details: "",
  visibility: "private",
  approvalRequired: false,
  capacityValue: null,
  dressCode: "",
  audience: "",
  bringItems: [],
};

type Key = keyof Form;
/** A field the planner left out (low confidence) is null. */
type Plan = { [K in Key]: Form[K] | null };

/** The order suggestions appear down the form. */
const keys: Key[] = [
  "eventType",
  "title",
  "details",
  "visibility",
  "approvalRequired",
  "capacityValue",
  "dressCode",
  "audience",
  "bringItems",
];

/** How each field is named in announcements and button names. */
const names: Record<Key, string> = {
  eventType: "event type",
  title: "title",
  details: "about text",
  visibility: "who can join",
  approvalRequired: "guest approval",
  capacityValue: "capacity",
  dressCode: "dress code",
  audience: "guest type",
  bringItems: "bring items",
};

/** A value as the app's suggestion chip writes it. */
function shown<K extends Key>(key: K, value: Form[K]): string {
  switch (key) {
    case "eventType":
      return eventTypes.find(([v]) => v === value)?.[1] ?? "";
    case "visibility":
      return value === "public" ? "Public" : "Private";
    case "approvalRequired":
      return value ? "Manual approval" : "Auto approve";
    case "capacityValue":
      return `${value as number} guests`;
    case "bringItems":
      return (value as string[]).join(", ");
    default:
      return String(value);
  }
}

type Sample = { id: string; label: string; prompt: string; plan: Plan };

/** Written in advance for this page, shaped like the planner's answers. Not real model output. */
const samples: Sample[] = [
  {
    id: "birthday",
    label: "Birthday",
    prompt: "Alex’s Birthday, 45 people, pizza, drinks and movie night",
    plan: {
      eventType: "birthday",
      title: "Alex’s Birthday Movie Night",
      details: "Celebrate Alex’s birthday with pizza, drinks and a movie.",
      visibility: "private",
      approvalRequired: null,
      capacityValue: 45,
      dressCode: "Casual",
      audience: null,
      bringItems: ["Snacks", "Blankets"],
    },
  },
  {
    id: "dinner",
    label: "Dinner",
    prompt:
      "Dinner at my place for 8 close friends, formal, everyone brings a dish",
    plan: {
      eventType: "dinner",
      title: "Dinner with Close Friends",
      details:
        "A formal dinner for close friends. Everyone brings a dish to share.",
      visibility: "private",
      approvalRequired: false,
      capacityValue: 8,
      dressCode: "Formal",
      audience: null,
      bringItems: ["A dish to share"],
    },
  },
  {
    id: "graduation",
    label: "Graduation",
    prompt:
      "Graduation gathering for Noura’s class, about 30 women, ask before joining",
    plan: {
      eventType: "graduation",
      title: "Noura’s Class Graduation",
      details: "A gathering to celebrate Noura’s class graduating.",
      visibility: null,
      approvalRequired: true,
      capacityValue: 30,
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

/** Access and privacy choices only the host makes. */
type HostSettings = {
  allowPlusOne: boolean;
  reveal: "now" | "later";
  exact: "all_viewers" | "going_only";
  hideNames: boolean;
  hidePhotos: boolean;
};

const blankHost: HostSettings = {
  allowPlusOne: false,
  reveal: "now",
  exact: "going_only",
  hideNames: false,
  hidePhotos: false,
};

/** open: chip showing. leaving: chip fading out. used / dismissed: chip gone. */
type Status = "none" | "open" | "leaving" | "used" | "dismissed";
type Statuses = Record<Key, Status>;
type Phase = "idle" | "generating" | "ready";

const noStatuses = () =>
  Object.fromEntries(keys.map((k) => [k, "none"])) as Statuses;

const EXIT_MS = 220;
const GENERATE_MS = 750;

function stillMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Scroll the phone's screen, never the page, so an element is in view. */
function reveal(
  box: HTMLElement | null,
  el: Element,
  align: "top" | "nearest" = "nearest",
) {
  if (!box) return;
  const b = box.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const pad = 12;
  let top: number | null = null;
  if (align === "top" || r.top < b.top + pad) {
    top = box.scrollTop + r.top - b.top - pad;
  } else if (r.bottom > b.bottom - pad) {
    top =
      box.scrollTop + Math.min(r.bottom - b.bottom + pad, r.top - b.top - pad);
  }
  if (top === null) return;
  box.scrollTo({ top, behavior: stillMotion() ? "auto" : "smooth" });
}

/* ---------- Pieces of the form ---------- */

function FieldHead({
  id,
  label,
  htmlFor,
  aside,
}: {
  id: string;
  label: string;
  htmlFor?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="gzp-pf-head">
      {htmlFor ? (
        <label id={id} htmlFor={htmlFor} className="gzp-pf-label">
          {label}
        </label>
      ) : (
        <span id={id} className="gzp-pf-label">
          {label}
        </span>
      )}
      {aside}
    </div>
  );
}

function Suggestion({
  name,
  value,
  order,
  leaving,
  disabled,
  buttonRef,
  onUse,
  onDismiss,
}: {
  name: string;
  value: string;
  /** Place down the form, so the chips arrive top to bottom. */
  order: number;
  leaving: boolean;
  disabled: boolean;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onUse: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className="gzp-pf-sug"
      style={{ "--i": order } as CSSProperties}
      data-leaving={leaving ? "" : undefined}
      inert={leaving}
    >
      <button
        ref={buttonRef}
        type="button"
        className="gzp-pf-sug-use"
        aria-label={`Use suggested ${name}: ${value}`}
        disabled={disabled}
        onClick={onUse}
      >
        <span className="gzp-pf-sug-tag" aria-hidden="true">
          <SparkIcon />
          Suggested:
        </span>
        <span className="gzp-pf-sug-value" aria-hidden="true">
          {value}
        </span>
        <span className="gzp-pf-sug-hint" aria-hidden="true">
          Tap to use
        </span>
      </button>
      <button
        type="button"
        className="gzp-pf-sug-x"
        aria-label={`Dismiss suggested ${name}`}
        disabled={disabled}
        onClick={onDismiss}
      >
        <XIcon />
      </button>
    </div>
  );
}

/* ---------- The section ---------- */

export function GthrzPlanner() {
  const hydrated = useHydrated();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [phase, setPhase] = useState<Phase>("idle");
  const [form, setForm] = useState<Form>(blankForm);
  const [status, setStatus] = useState<Statuses>(noStatuses);
  const [bringLeft, setBringLeft] = useState<string[]>([]);
  const [undo, setUndo] = useState<Partial<Form>>({});
  const [flash, setFlash] = useState<{ key: Key; n: number } | null>(null);
  const [bringDraft, setBringDraft] = useState("");
  const [announcement, setAnnouncement] = useState("");
  // Settings the planner never touches. The app's starting values.
  const [host, setHost] = useState<HostSettings>(blankHost);

  const controls = useRef<Partial<Record<Key, HTMLElement | null>>>({});
  const chips = useRef<Partial<Record<Key, HTMLButtonElement | null>>>({});
  const bringChips = useRef<(HTMLButtonElement | null)[]>([]);
  const generateBtn = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<(() => HTMLElement | null | undefined) | null>(
    null,
  );
  const timers = useRef<number[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  // Which element to bring into view inside the phone after the next render.
  const pendingReveal = useRef<(() => HTMLElement | null | undefined) | null>(
    null,
  );
  // The "Scroll" cue shows until the visitor has scrolled the phone or reached its end.
  const [cue, setCue] = useState(true);

  const sample = samples.find((s) => s.id === sampleId) ?? samples[0];
  const plan = sample.plan;
  const openKeys = keys.filter((k) => status[k] === "open");
  const offeredCount = keys.filter((k) => status[k] !== "none").length;

  // Focus moves after the render that puts its target on the page.
  useEffect(() => {
    const target = pendingFocus.current?.();
    if (target) {
      pendingFocus.current = null;
      // The page stays put; the phone's own screen scrolls to the field.
      target.focus({ preventScroll: true });
      if (scroller.current?.contains(target)) {
        reveal(scroller.current, target.closest(".gzp-pf-field") ?? target);
      }
    }
    const toShow = pendingReveal.current?.();
    if (toShow) {
      pendingReveal.current = null;
      reveal(scroller.current, toShow, "top");
    }
  });

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  /** Inside the phone, scrolling stays put mid-list; at either end the page takes over. */
  function onScreenScroll() {
    const box = scroller.current;
    if (!box) return;
    const atTop = box.scrollTop <= 0;
    const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
    box.style.overscrollBehaviorY = atTop || atEnd ? "auto" : "contain";
    if (cue && (box.scrollTop > 8 || atEnd)) setCue(false);
  }

  function later(fn: () => void, ms: number) {
    if (ms <= 0) {
      fn();
      return;
    }
    timers.current.push(window.setTimeout(fn, ms));
  }

  function focusSoon(get: () => HTMLElement | null | undefined) {
    pendingFocus.current = get;
  }

  /** Fade a chip out, then mark it done. */
  function retire(key: Key, end: "used" | "dismissed") {
    setStatus((s) => ({ ...s, [key]: "leaving" }));
    later(
      () => setStatus((s) => (s[key] === "leaving" ? { ...s, [key]: end } : s)),
      stillMotion() ? 0 : EXIT_MS,
    );
  }

  function pulse(key: Key) {
    setFlash((f) => ({ key, n: (f?.n ?? 0) + 1 }));
  }

  /** The next chip still showing after this field, or before it. */
  function nextChip(after: Key) {
    const i = keys.indexOf(after);
    const order = [...keys.slice(i + 1), ...keys.slice(0, i)];
    const k = order.find((x) => status[x] === "open");
    if (!k) return null;
    return k === "bringItems"
      ? bringChips.current.find(Boolean)
      : chips.current[k];
  }

  function pick(id: string) {
    if (id === sampleId) return;
    setSampleId(id);
    if (phase !== "idle") {
      setPhase("idle");
      setForm(blankForm);
      setStatus(noStatuses());
      setBringLeft([]);
      setUndo({});
      setAnnouncement(
        "New sentence. The form is cleared. Press Generate Event Plan.",
      );
    }
  }

  function generate() {
    if (phase === "generating") return;
    setPhase("generating");
    setAnnouncement("Planning your event…");
    later(
      () => {
        const next = noStatuses();
        let count = 0;
        for (const k of keys) {
          if (plan[k] !== null) {
            next[k] = "open";
            count++;
          }
        }
        setStatus(next);
        setBringLeft(
          (plan.bringItems ?? []).filter(
            (item) => !form.bringItems.includes(item),
          ),
        );
        setUndo({});
        setPhase("ready");
        setAnnouncement(
          `${count} suggestions ready. Each one sits under its field.`,
        );
        focusSoon(() => generateBtn.current);
        pendingReveal.current = () =>
          scroller.current
            ?.querySelector(".gzp-pf-sug")
            ?.closest<HTMLElement>(".gzp-pf-field");
        // Stacked layout: the phone sits under the button, so bring it up.
        const phone = phoneRef.current;
        if (phone && window.matchMedia("(max-width: 959px)").matches) {
          const r = phone.getBoundingClientRect();
          if (r.top > window.innerHeight * 0.5 || r.bottom < 0) {
            phone.scrollIntoView({
              block: "start",
              behavior: stillMotion() ? "auto" : "smooth",
            });
          }
        }
      },
      stillMotion() ? 0 : GENERATE_MS,
    );
  }

  function accept(key: Exclude<Key, "bringItems">) {
    const value = plan[key];
    if (value === null || status[key] !== "open") return;
    setUndo((u) => ({ ...u, [key]: form[key] }));
    setForm((f) => ({ ...f, [key]: value }));
    retire(key, "used");
    pulse(key);
    setAnnouncement(
      `${names[key][0].toUpperCase()}${names[key].slice(1)} set to ${shown(key, value)}.`,
    );
    focusSoon(() => controls.current[key]);
  }

  function acceptBringItem(item: string) {
    const left = bringLeft.filter((x) => x !== item);
    setBringLeft(left);
    setForm((f) =>
      f.bringItems.includes(item)
        ? f
        : { ...f, bringItems: [...f.bringItems, item] },
    );
    pulse("bringItems");
    if (left.length === 0) {
      retire("bringItems", "used");
      focusSoon(() => nextChip("bringItems") ?? controls.current.bringItems);
    } else {
      focusSoon(() => bringChips.current.find(Boolean));
    }
    setAnnouncement(`${item} added to the bring list.`);
  }

  function dismiss(key: Key) {
    retire(key, "dismissed");
    setAnnouncement(`Suggested ${names[key]} dismissed.`);
    focusSoon(() => nextChip(key) ?? controls.current[key]);
  }

  function undoUse(key: Exclude<Key, "bringItems">) {
    const before = undo[key];
    setForm((f) => ({
      ...f,
      [key]: before === undefined ? blankForm[key] : before,
    }));
    setStatus((s) => ({ ...s, [key]: "open" }));
    setUndo((u) => {
      const rest = { ...u };
      delete rest[key];
      return rest;
    });
    setAnnouncement(`Suggested ${names[key]} undone. The suggestion is back.`);
    focusSoon(() => chips.current[key]);
  }

  function acceptAll() {
    const count = openKeys.length;
    const nextForm = { ...form };
    const nextUndo = { ...undo };
    for (const k of openKeys) {
      if (k === "bringItems") {
        nextForm.bringItems = [
          ...nextForm.bringItems,
          ...bringLeft.filter((x) => !nextForm.bringItems.includes(x)),
        ];
        continue;
      }
      const v = plan[k];
      if (v === null) continue;
      (nextUndo as Record<Key, unknown>)[k] = form[k];
      (nextForm as Record<Key, unknown>)[k] = v;
    }
    setForm(nextForm);
    setUndo(nextUndo);
    setBringLeft([]);
    const leave = stillMotion() ? 0 : EXIT_MS;
    setStatus((s) => {
      const n = { ...s };
      for (const k of openKeys) n[k] = "leaving";
      return n;
    });
    later(
      () =>
        setStatus((s) => {
          const n = { ...s };
          for (const k of openKeys) if (n[k] === "leaving") n[k] = "used";
          return n;
        }),
      leave,
    );
    setAnnouncement(`Used all ${count} suggestions.`);
    focusSoon(() => generateBtn.current);
  }

  function setField<K extends Key>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addBring(raw: string) {
    const item = raw.trim();
    if (!item) return;
    setForm((f) =>
      f.bringItems.some((b) => b.toLowerCase() === item.toLowerCase())
        ? f
        : { ...f, bringItems: [...f.bringItems, item] },
    );
    setBringDraft("");
  }

  function removeBring(item: string) {
    setForm((f) => ({
      ...f,
      bringItems: f.bringItems.filter((b) => b !== item),
    }));
    setAnnouncement(`${item} removed from the bring list.`);
    focusSoon(() => controls.current.bringItems);
  }

  /* ---- Render helpers ---- */

  const flashOf = (key: Key) =>
    flash?.key === key ? (
      <span key={flash.n} className="gzp-pf-flash" aria-hidden="true" />
    ) : null;

  function chipFor(key: Exclude<Key, "bringItems">) {
    const s = status[key];
    const value = plan[key];
    if ((s !== "open" && s !== "leaving") || value === null) return null;
    return (
      <Suggestion
        name={names[key]}
        value={shown(key, value)}
        order={keys.indexOf(key)}
        leaving={s === "leaving"}
        disabled={!hydrated}
        buttonRef={(el) => {
          chips.current[key] = el;
        }}
        onUse={() => accept(key)}
        onDismiss={() => dismiss(key)}
      />
    );
  }

  function undoFor(key: Exclude<Key, "bringItems">) {
    if (status[key] !== "used") return null;
    return (
      <span className="gzp-pf-used">
        <span aria-hidden="true">Suggested</span>
        <button
          type="button"
          className="gzp-pf-undo"
          aria-label={`Undo suggested ${names[key]}`}
          onClick={() => undoUse(key)}
        >
          Undo
        </button>
      </span>
    );
  }

  /** A two- or three-way control from the app, like Private / Public. */
  function segmented<K extends Key>(
    k: K,
    options: { label: string; on: boolean; pick: Form[K] }[],
  ) {
    return (
      <div
        className="gzp-pf-seg"
        role="group"
        aria-labelledby={`pf-${k}`}
        data-count={options.length}
      >
        {options.map((o) => (
          <button
            key={o.label}
            ref={
              o.on
                ? (el) => {
                    controls.current[k] = el;
                  }
                : undefined
            }
            type="button"
            aria-pressed={o.on}
            disabled={!hydrated}
            onClick={() => setField(k, o.pick)}
          >
            {o.label}
          </button>
        ))}
      </div>
    );
  }

  /** A host-only choice: same control, never a suggestion. */
  function hostSeg<K extends keyof HostSettings>(
    k: K,
    options: { label: string; value: HostSettings[K] }[],
  ) {
    return (
      <div
        className="gzp-pf-seg"
        role="group"
        aria-labelledby={`pf-host-${k}`}
        data-count={options.length}
      >
        {options.map((o) => (
          <button
            key={o.label}
            type="button"
            aria-pressed={host[k] === o.value}
            disabled={!hydrated}
            onClick={() => setHost((h) => ({ ...h, [k]: o.value }))}
          >
            {o.label}
          </button>
        ))}
      </div>
    );
  }

  const hostTag = <span className="gzp-pf-host">Host sets this</span>;

  const cardText =
    phase === "idle"
      ? "Describe your event and Smart Planner prepares the first draft."
      : phase === "generating"
        ? "Planning your event…"
        : openKeys.length === 0
          ? "All suggestions reviewed."
          : openKeys.length === offeredCount
            ? `${openKeys.length} suggestions ready.`
            : `${openKeys.length} suggestion${openKeys.length === 1 ? "" : "s"} remaining.`;

  const bringStatus = status.bringItems;

  return (
    <section
      id="planner"
      className="gzp-section gzp-planner"
      aria-labelledby="planner-title"
    >
      <div className="gzp-pl">
        <div className="gzp-pl-head">
          <p className="gzp-kicker">Smart Planner</p>
          <h2 id="planner-title" className="gzp-h2">
            <span>One sentence in.</span> <span>Every field, your call.</span>
          </h2>
          <p className="gzp-intro">
            A suggestion appears under each field it can fill. Nothing changes
            until the host taps it.
          </p>
        </div>

        {/* The sentence and the button live beside the phone. */}
        <div className="gzp-pl-ask">
          <p className="gzp-pl-ask-label" id="pf-pick">
            Pick a sentence
          </p>
          <div
            className="gzp-pl-samples"
            role="radiogroup"
            aria-labelledby="pf-pick"
          >
            {samples.map((s) => (
              <label key={s.id} className="gzp-pl-sample">
                <input
                  type="radio"
                  name="gzp-planner-sample"
                  checked={s.id === sampleId}
                  disabled={!hydrated || phase === "generating"}
                  onChange={() => pick(s.id)}
                />
                <span>{s.label}</span>
              </label>
            ))}
          </div>
          <p className="gzp-pl-quote" aria-live="off">
            &ldquo;{sample.prompt}&rdquo;
          </p>
          <div className="gzp-pl-actions">
            <button
              ref={generateBtn}
              type="button"
              className="gzp-btn gzp-pl-go"
              data-busy={phase === "generating" ? "" : undefined}
              disabled={!hydrated}
              aria-disabled={phase === "generating" || undefined}
              onClick={generate}
            >
              {phase === "generating" ? (
                <span className="gzp-pf-spin" aria-hidden="true" />
              ) : (
                <SparkIcon />
              )}
              {phase === "generating"
                ? "Generating…"
                : phase === "ready"
                  ? "Generate Again"
                  : "Generate Event Plan"}
            </button>
            {phase === "ready" && openKeys.length > 1 ? (
              <button
                type="button"
                className="gzp-btn gzp-btn-quiet"
                disabled={!hydrated}
                onClick={acceptAll}
              >
                Use all {openKeys.length}
              </button>
            ) : null}
          </div>
          <p className="gzp-pl-note">
            Sample answers, written for this page. No AI request is made.
          </p>
        </div>

        {/* ---- The New Event form, scrolling inside a phone ---- */}
        <div className="gzp-pl-phone" ref={phoneRef}>
          <IPhone
            time="9:41"
            className="gzp-pf-ip"
            screenProps={{ className: "gzp-pf-screen" }}
          >
            <div className="gzp-pf" data-phase={phase}>
              <div className="gzp-pf-bar" aria-hidden="true">
                <span className="gzp-pf-back">
                  <BackIcon />
                </span>
                <span>New Event</span>
              </div>
              <div
                ref={scroller}
                className="gzp-pf-scroll"
                role="region"
                aria-label="New event form, scrolls"
                tabIndex={0}
                onScroll={onScreenScroll}
              >
                <div className="gzp-pf-body">
                  {/* Smart Planner card: a mirror of the controls beside the phone */}
                  <div className="gzp-pf-planner">
                    <p className="gzp-pf-planner-title">
                      <SparkIcon />
                      Smart Planner
                    </p>
                    <p className="gzp-pf-planner-text">{cardText}</p>
                  </div>

                  {/* Event type */}
                  <div className="gzp-pf-field">
                    <FieldHead
                      id="pf-eventType"
                      label="Event type"
                      aside={undoFor("eventType")}
                    />
                    <div
                      className="gzp-pf-types"
                      role="group"
                      aria-labelledby="pf-eventType"
                    >
                      {flashOf("eventType")}
                      {eventTypes.map(([value, label]) => {
                        const on = form.eventType === value;
                        return (
                          <button
                            key={value}
                            ref={
                              on
                                ? (el) => {
                                    controls.current.eventType = el;
                                  }
                                : undefined
                            }
                            type="button"
                            aria-pressed={on}
                            disabled={!hydrated}
                            onClick={() =>
                              setField("eventType", on ? null : value)
                            }
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    {chipFor("eventType")}
                  </div>

                  {/* Essentials */}
                  <p className="gzp-pf-section">Essentials</p>

                  <div className="gzp-pf-field">
                    <FieldHead
                      id="pf-title"
                      label="Title *"
                      htmlFor="pf-title-input"
                      aside={undoFor("title")}
                    />
                    <div className="gzp-pf-control">
                      {flashOf("title")}
                      <input
                        id="pf-title-input"
                        ref={(el) => {
                          controls.current.title = el;
                        }}
                        className="gzp-pf-input"
                        type="text"
                        autoComplete="off"
                        value={form.title}
                        placeholder="e.g., Eid gathering, Istiraha night…"
                        disabled={!hydrated}
                        onChange={(e) => setField("title", e.target.value)}
                      />
                    </div>
                    {chipFor("title")}
                  </div>

                  <div className="gzp-pf-field">
                    <FieldHead
                      id="pf-date"
                      label="Date & Time *"
                      htmlFor="pf-date-input"
                      aside={
                        <span className="gzp-pf-host">Host fills this</span>
                      }
                    />
                    <div className="gzp-pf-control gzp-pf-iconed">
                      <CalendarIcon />
                      <input
                        id="pf-date-input"
                        className="gzp-pf-input"
                        type="text"
                        readOnly
                        placeholder="Tap to choose date and time"
                        aria-describedby="pf-host-note"
                      />
                    </div>
                  </div>

                  <div className="gzp-pf-field">
                    <FieldHead
                      id="pf-location"
                      label="Location"
                      htmlFor="pf-location-input"
                      aside={
                        <span className="gzp-pf-host">Host fills this</span>
                      }
                    />
                    <div className="gzp-pf-control gzp-pf-iconed">
                      <PlaceIcon />
                      <input
                        id="pf-location-input"
                        className="gzp-pf-input"
                        type="text"
                        readOnly
                        placeholder="Pick a location (optional)"
                        aria-describedby="pf-host-note"
                      />
                    </div>
                    <p id="pf-host-note" className="vb-sr">
                      Smart Planner never suggests dates, times or locations.
                    </p>
                  </div>

                  <div className="gzp-pf-field">
                    <FieldHead
                      id="pf-details"
                      label="About"
                      htmlFor="pf-details-input"
                      aside={undoFor("details")}
                    />
                    <div className="gzp-pf-control">
                      {flashOf("details")}
                      <textarea
                        id="pf-details-input"
                        ref={(el) => {
                          controls.current.details = el;
                        }}
                        className="gzp-pf-input gzp-pf-area"
                        rows={3}
                        value={form.details}
                        placeholder="What’s this event about?"
                        disabled={!hydrated}
                        onChange={(e) => setField("details", e.target.value)}
                      />
                    </div>
                    {chipFor("details")}
                  </div>

                  {/* Access */}
                  <div className="gzp-pf-card">
                    <p className="gzp-pf-section">Access</p>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-visibility"
                        label="Who can join"
                        aside={undoFor("visibility")}
                      />
                      <div className="gzp-pf-control">
                        {flashOf("visibility")}
                        {segmented("visibility", [
                          {
                            label: "Private",
                            on: form.visibility === "private",
                            pick: "private",
                          },
                          {
                            label: "Public",
                            on: form.visibility === "public",
                            pick: "public",
                          },
                        ])}
                      </div>
                      <p className="gzp-pf-help">
                        {form.visibility === "private"
                          ? "Only people with the code can find this event."
                          : "Visible in Discover. Share the code for quick access."}
                      </p>
                      {chipFor("visibility")}
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-approvalRequired"
                        label="Guest approval"
                        aside={undoFor("approvalRequired")}
                      />
                      <div className="gzp-pf-control">
                        {flashOf("approvalRequired")}
                        {segmented("approvalRequired", [
                          {
                            label: "Auto approve",
                            on: !form.approvalRequired,
                            pick: false,
                          },
                          {
                            label: "Manual approval",
                            on: form.approvalRequired,
                            pick: true,
                          },
                        ])}
                      </div>
                      <p className="gzp-pf-help">
                        {form.approvalRequired
                          ? "You approve each request"
                          : "Anyone can join instantly"}
                      </p>
                      {chipFor("approvalRequired")}
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-host-allowPlusOne"
                        label="Allow extra"
                        aside={hostTag}
                      />
                      {hostSeg("allowPlusOne", [
                        { label: "No", value: false },
                        { label: "Yes", value: true },
                      ])}
                      <p className="gzp-pf-help">
                        Guests can bring one additional person
                      </p>
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-capacityValue"
                        label="Capacity"
                        aside={undoFor("capacityValue")}
                      />
                      <div className="gzp-pf-control">
                        {flashOf("capacityValue")}
                        {/* "Set limit" opens a number sheet in the app; here it starts at the sheet's 50. */}
                        {segmented("capacityValue", [
                          {
                            label: "Unlimited",
                            on: form.capacityValue === null,
                            pick: null,
                          },
                          {
                            label:
                              form.capacityValue === null
                                ? "Set limit"
                                : `${form.capacityValue} guests`,
                            on: form.capacityValue !== null,
                            pick: form.capacityValue ?? 50,
                          },
                        ])}
                      </div>
                      {chipFor("capacityValue")}
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-dressCode"
                        label="Dress code"
                        aside={undoFor("dressCode")}
                      />
                      <div className="gzp-pf-control">
                        {flashOf("dressCode")}
                        {/* "Set dress code" opens a list in the app; here it picks the list's first, Casual. */}
                        {segmented("dressCode", [
                          {
                            label: "None",
                            on: form.dressCode === "",
                            pick: "",
                          },
                          {
                            label: form.dressCode || "Set dress code",
                            on: form.dressCode !== "",
                            pick: form.dressCode || "Casual",
                          },
                        ])}
                      </div>
                      {chipFor("dressCode")}
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-audience"
                        label="Guest type"
                        aside={undoFor("audience")}
                      />
                      <div className="gzp-pf-control">
                        {flashOf("audience")}
                        {segmented(
                          "audience",
                          guestTypes.map((g) => ({
                            label: g,
                            on: form.audience === g,
                            pick: form.audience === g ? "" : g,
                          })),
                        )}
                      </div>
                      {chipFor("audience")}
                    </div>
                  </div>

                  {/* Privacy: the host's alone */}
                  <div className="gzp-pf-card">
                    <div className="gzp-pf-head">
                      <p className="gzp-pf-section">Privacy</p>
                      {hostTag}
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-host-reveal"
                        label="When do guests see the address?"
                      />
                      {/* "Reveal later" opens an hours sheet in the app; 24h is its first choice. */}
                      {hostSeg("reveal", [
                        { label: "Visible now", value: "now" },
                        {
                          label:
                            host.reveal === "later"
                              ? "24h before"
                              : "Reveal later",
                          value: "later",
                        },
                      ])}
                      <p className="gzp-pf-help">
                        {host.reveal === "later"
                          ? "Address is hidden until the reveal time"
                          : "Address is visible to all guests"}
                      </p>
                    </div>

                    <div className="gzp-pf-field">
                      <FieldHead
                        id="pf-host-exact"
                        label="Who sees exact location"
                      />
                      {hostSeg("exact", [
                        { label: "All viewers", value: "all_viewers" },
                        { label: "Going only", value: "going_only" },
                      ])}
                      <p className="gzp-pf-help">
                        {host.exact === "going_only"
                          ? "Only confirmed guests see the address"
                          : "Anyone who views the event can see the address"}
                      </p>
                    </div>

                    <div className="gzp-pf-pair">
                      <div className="gzp-pf-field">
                        <FieldHead id="pf-host-hideNames" label="Guest names" />
                        {hostSeg("hideNames", [
                          { label: "Show", value: false },
                          { label: "Hide", value: true },
                        ])}
                      </div>
                      <div className="gzp-pf-field">
                        <FieldHead
                          id="pf-host-hidePhotos"
                          label="Guest photos"
                        />
                        {hostSeg("hidePhotos", [
                          { label: "Show", value: false },
                          { label: "Hide", value: true },
                        ])}
                      </div>
                    </div>
                  </div>

                  {/* Extras: the optional lineup, folded to one row here */}
                  <div className="gzp-pf-card gzp-pf-row">
                    <p className="gzp-pf-section">Extras</p>
                    <p className="gzp-pf-row-text">
                      Lineup <span>Optional, added by the host</span>
                    </p>
                  </div>

                  {/* Bring */}
                  <div className="gzp-pf-card">
                    <p className="gzp-pf-section" id="pf-bringItems">
                      Bring
                    </p>
                    <div className="gzp-pf-field">
                      <p className="gzp-pf-help gzp-pf-help-top">
                        Add items guests can bring
                      </p>
                      <div className="gzp-pf-control gzp-pf-bring-add">
                        {flashOf("bringItems")}
                        <label htmlFor="pf-bring-input" className="vb-sr">
                          Add custom item
                        </label>
                        <input
                          id="pf-bring-input"
                          ref={(el) => {
                            controls.current.bringItems = el;
                          }}
                          className="gzp-pf-input"
                          type="text"
                          autoComplete="off"
                          value={bringDraft}
                          placeholder="Add custom item"
                          disabled={!hydrated}
                          onChange={(e) => setBringDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addBring(bringDraft);
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="gzp-pf-add"
                          disabled={!hydrated}
                          onClick={() => addBring(bringDraft)}
                        >
                          Add
                        </button>
                      </div>

                      {form.bringItems.length > 0 ? (
                        <ul className="gzp-pf-items" aria-label="Bring list">
                          {form.bringItems.map((item) => (
                            <li key={item}>
                              <span>{item}</span>
                              <button
                                type="button"
                                aria-label={`Remove ${item}`}
                                onClick={() => removeBring(item)}
                              >
                                <XIcon />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {(bringStatus === "open" || bringStatus === "leaving") &&
                      bringLeft.length > 0 ? (
                        <div
                          className="gzp-pf-sug gzp-pf-sug-list"
                          style={{ "--i": keys.length - 1 } as CSSProperties}
                          data-leaving={
                            bringStatus === "leaving" ? "" : undefined
                          }
                          inert={bringStatus === "leaving"}
                        >
                          <div className="gzp-pf-sug-body">
                            <span className="gzp-pf-sug-tag">
                              <SparkIcon />
                              Suggested:
                            </span>
                            <div className="gzp-pf-sug-items">
                              {bringLeft.map((item, i) => (
                                <button
                                  key={item}
                                  ref={(el) => {
                                    bringChips.current[i] = el;
                                  }}
                                  type="button"
                                  aria-label={`Add suggested item: ${item}`}
                                  disabled={!hydrated}
                                  onClick={() => acceptBringItem(item)}
                                >
                                  {item}
                                  <PlusIcon />
                                </button>
                              ))}
                            </div>
                            <span className="gzp-pf-sug-hint">
                              Tap an item to add it
                            </span>
                          </div>
                          <button
                            type="button"
                            className="gzp-pf-sug-x"
                            aria-label="Dismiss suggested bring items"
                            disabled={!hydrated}
                            onClick={() => dismiss("bringItems")}
                          >
                            <XIcon />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <p className="gzp-pf-foot">
                    The app also has a cover photo and a price. The host sets
                    both.
                  </p>
                </div>
              </div>
              <span
                className="gzp-pf-cue"
                data-hidden={cue ? undefined : ""}
                aria-hidden="true"
              >
                Scroll &darr;
              </span>
            </div>
          </IPhone>
        </div>

        <p className="vb-sr" role="status" aria-live="polite">
          {announcement}
        </p>

        {/* ---- Light proof, after the interaction ---- */}
        <div className="gzp-pl-more">
          <dl className="gzp-pl-facts">
            <div>
              <dt>It can suggest</dt>
              <dd>
                Title, about, event type, who can join, guest approval,
                capacity, dress code, guest type and what to bring.
              </dd>
            </div>
            <div>
              <dt>Never</dt>
              <dd>
                Dates, times, locations, the address reveal, guest names and photos, invite codes or cover
                photos. When it isn&rsquo;t sure, it leaves the field alone.
              </dd>
            </div>
          </dl>
          <div className="gzp-pl-proof">
            <p className="gzp-pl-proof-title">Smart Planner in the app</p>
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
                      sizes="(max-width: 699px) 10rem, 9rem"
                    />
                    <span className="gzp-planner-shot-label">{step}</span>
                  </DocumentViewer>
                </li>
              ))}
            </ol>
            <p className="gzp-pl-tech">
              Built with OpenAI (gpt-5-mini), called through a Supabase
              function.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
