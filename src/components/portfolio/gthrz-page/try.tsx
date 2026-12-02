"use client";

import { useEffect, useRef, useState } from "react";
import {
  approvalNotNeeded,
  clockStops,
  defaultSettings,
  demoEvent,
  explain,
  guestName,
  guestView,
  revealStop,
  revealTime,
  stepStates,
  stopLabel,
  storyBeat,
  type DemoSettings,
  type RsvpStatus,
} from "@/lib/gthrz-demo";
import { useHydrated } from "@/lib/use-hydrated";
import { CheckIcon, ClockIcon, GateMark } from "./icons";
import { AddressBadge, GuestPhone } from "./try/guest-phone";
import { TrySettings } from "./try/settings";

/** Each beat, with a shorter label for the pinned bar on phones. */
const steps = [
  { text: "Approve Sara", short: "Approve Sara", skipped: "Not needed: anyone can open it" },
  { text: "Let time pass", short: "Time passes", skipped: "Not needed: no wait" },
  { text: "The exact address unlocks", short: "Unlocks", skipped: "" },
];

/** From here the rules sit open in the host's column (beside the phones from 1600px). */
const WIDE = "(min-width: 1000px)";

const statusWords: Record<RsvpStatus, string> = {
  none: "No request",
  pending: "Waiting for you",
  going: "Going",
  declined: "Declined",
};

/**
 * The host's side of Pizza Night in three beats: Sara asks to join, the host
 * approves, the clock reaches the reveal time and the address unlocks on
 * Sara's phone, while a stranger's phone stays sealed. Then the rules open up.
 */
export function GthrzTry() {
  const hydrated = useHydrated();
  const [settings, setSettings] = useState<DemoSettings>(defaultSettings);
  const [status, setStatus] = useState<RsvpStatus>("pending");
  const [clock, setClock] = useState(0);
  const [shown, setShown] = useState<"sara" | "stranger">("sara");
  const [rulesOpen, setRulesOpen] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const settingsPanel = useRef<HTMLDetailsElement>(null);
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  // Wide screens: the rules start open in their own column. Setting `open` fires
  // the toggle event, which keeps rulesOpen in step.
  useEffect(() => {
    if (settingsPanel.current && window.matchMedia(WIDE).matches) settingsPanel.current.open = true;
  }, []);

  // Narrow screens: the host's card is pinned to the bottom; the phones keep clear of it.
  useEffect(() => {
    const node = host.current;
    const root = section.current;
    if (!node || !root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      root.style.setProperty("--gzt-bar", `${Math.round(entry.contentRect.height)}px`);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stop = clockStops[clock];
  const going = demoEvent.alreadyGoing + (status === "going" ? 1 : 0);
  // Sara found the event in Discover, or used the code when it's private.
  const sara = guestView(settings, status, true, stop.hours, going);
  const stranger = guestView(settings, "none", false, stop.hours, going);
  const beat = storyBeat(status, settings, stop.hours);
  const states = stepStates(status, settings, stop.hours);
  const line = explain(status, settings, stop.hours, sara, stranger);
  const skipTo = revealStop(settings.reveal);

  function change<K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
  }

  /** Back to the start of the story; the visitor's rule changes stay. */
  function replay() {
    setStatus("pending");
    setClock(0);
    setShown("sara");
  }

  function resetRules() {
    setSettings(defaultSettings);
    setClock(0);
  }

  /** The secondary button goes away after Decline, so focus moves to the one that stays. */
  function decline() {
    setStatus("declined");
    requestAnimationFrame(() => primary.current?.focus({ preventScroll: true }));
  }

  /** A tap brings Sara's phone into view when it isn't already (narrow screens pin the host's card at the bottom). */
  function showPhone(byPointer: boolean, force = false) {
    if (!byPointer) return;
    setShown("sara");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      const phone = document.getElementById("gzt-sara");
      if (!phone) return;
      // The address row is what changes; if it's already on screen, stay put.
      const row = phone.querySelector(".gzt-seal") ?? phone;
      const rect = row.getBoundingClientRect();
      const pinned = window.matchMedia("(max-width: 999px)").matches ? (host.current?.offsetHeight ?? 0) : 0;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) * 16 || 68;
      const inView = rect.top >= navH + 8 && rect.bottom <= window.innerHeight - pinned - 8;
      if (inView && !force) return;
      phone.scrollIntoView({ block: pinned ? "end" : "start", behavior: still ? "auto" : "smooth" });
    });
  }

  function openSettings() {
    const panel = settingsPanel.current;
    if (!panel) return;
    panel.open = true;
    const summary = panel.querySelector("summary");
    summary?.focus({ preventScroll: true });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    summary?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  type Action = "approve" | "decline" | "undo" | "skip" | "reset" | "rules" | "phones";
  const actions: Record<Action, () => void> = {
    approve: () => setStatus("going"),
    decline,
    undo: () => setStatus("pending"),
    skip: () => setClock(skipTo),
    reset: replay,
    rules: openSettings,
    phones: () => showPhone(true, true),
  };

  const primaryAction: { label: string; run: Action } =
    status === "declined" && beat === 1
      ? { label: "Undo", run: "undo" }
      : beat === 1
        ? { label: `Approve ${guestName}`, run: "approve" }
        : beat === 2
          ? { label: `Skip to ${revealTime(settings.reveal)}`, run: "skip" }
          : { label: "Replay the story", run: "reset" };

  const open = approvalNotNeeded(settings);
  const secondaryAction: { label: string; run: Action } | null =
    open && status === "pending"
      ? { label: "Approve Sara", run: "approve" }
      : open && status === "declined"
        ? { label: "Undo", run: "undo" }
        : status === "declined"
          ? null
          : beat === 1
        ? { label: "Decline", run: "decline" }
        : beat === 2
          ? { label: "Undo", run: "undo" }
          : rulesOpen
            ? { label: "See the phones", run: "phones" }
            : { label: "Change the rules", run: "rules" };

  return (
    <section
      ref={section}
      id="try"
      className="gzp-section gzp-try gzt"
      aria-labelledby="try-title"
      data-beat={beat}
      data-rules={rulesOpen ? "open" : undefined}
    >
      <div className="gzt-head">
        <p className="gzp-kicker">Try it</p>
        <h2 id="try-title" className="gzp-h2">
          Host Pizza Night and watch what each guest sees.
        </h2>
        <p className="gzp-intro gzt-intro">
          You&rsquo;re the host. Approve Sara, let the clock run, and the exact address unlocks on her phone only.
          Sample event, the app&rsquo;s real rules.
        </p>
      </div>

      <div className="gzt-stage">
        <div ref={host} className="gzt-host" data-ui="">
          <p className="gzt-host-head">
            <GateMark />
            <span>Your side, as host</span>
            <span className="gzt-sample">Sample</span>
          </p>

          <ol className="gzt-steps" aria-label="The story">
            {steps.map((step, index) => {
              const state = states[index];
              return (
                <li key={step.text} data-state={state} aria-current={state === "current" ? "step" : undefined}>
                  <span className="gzt-step-mark" aria-hidden="true">
                    {state === "done" ? <CheckIcon /> : state === "skipped" ? "–" : index + 1}
                  </span>
                  <span className="gzt-step-text">
                    {step.text}
                    {state === "skipped" ? <span className="gzt-step-note"> · {step.skipped}</span> : null}
                  </span>
                  <span className="gzt-step-short" aria-hidden="true">
                    {step.short}
                  </span>
                  {state === "done" ? <span className="vb-sr"> (done)</span> : null}
                </li>
              );
            })}
          </ol>

          <div className="gzt-req" data-status={status}>
            <span className="gzt-avatar" aria-hidden="true">
              S
            </span>
            <span className="gzt-req-who">
              <strong>{guestName}</strong>
              <span>{settings.visibility === "public" ? "Found it in Discover" : `Used invite code ${demoEvent.code}`}</span>
            </span>
            <span className="gzt-req-status" data-status={status}>
              {status === "going" ? <CheckIcon /> : null}
              {statusWords[status]}
            </span>
          </div>

          <p className="gzt-line" role="status">
            {line}
          </p>

          {/* Phones: the two screens summed up in the pinned bar, for when they're scrolled away.
              Visual only; the sentence above says it. */}
          <p className="gzt-bar-sum" aria-hidden="true">
            <span>
              Sara <AddressBadge view={sara} short />
            </span>
            <span>
              Stranger <AddressBadge view={stranger} short />
            </span>
          </p>

          <div className="gzt-actions">
            <button
              ref={primary}
              type="button"
              className="gzp-btn gzt-primary"
              disabled={!hydrated}
              onClick={(event) => {
                actions[primaryAction.run]();
                if (primaryAction.run === "approve" || primaryAction.run === "skip") showPhone(event.detail > 0);
              }}
            >
              {primaryAction.label}
              {primaryAction.run === "skip" ? <span aria-hidden="true">→</span> : null}
            </button>
            {secondaryAction ? (
              <button
                type="button"
                className="gzp-btn gzp-btn-quiet gzt-secondary"
                data-for={secondaryAction.run}
                disabled={!hydrated}
                onClick={actions[secondaryAction.run]}
              >
                {secondaryAction.label}
              </button>
            ) : null}
            {open && status === "pending" ? (
              <button type="button" className="gzt-tertiary" disabled={!hydrated} onClick={decline}>
                Decline
              </button>
            ) : null}
          </div>
        </div>

        <div className="gzt-phones">
          <p className="gzt-clock">
            <ClockIcon />
            <span className="vb-sr">Time now: </span>
            <strong>{stopLabel(stop)}</strong>
            <span>· {stop.note}</span>
          </p>

          {/* Phones: one screen at a time, chosen here. Wider screens show both and hide this. */}
          <div className="gzt-tabs" role="radiogroup" aria-label="Whose phone to show">
            {(
              [
                ["sara", "Sara", sara],
                ["stranger", "A stranger", stranger],
              ] as const
            ).map(([id, label, view]) => (
              <label key={id} data-cue={(id === "stranger" && beat === 3 && shown === "sara") || undefined}>
                <input
                  type="radio"
                  name="gzt-shown"
                  value={id}
                  checked={shown === id}
                  disabled={!hydrated}
                  onChange={() => setShown(id)}
                />
                <span>
                  <strong>{label}</strong>
                  <AddressBadge view={view} />
                </span>
              </label>
            ))}
          </div>

          <div className="gzt-pair" data-show={shown}>
            <GuestPhone id="gzt-sara" name="Sara" possessive="Sara’s" view={sara} settings={settings} status={status} stop={stop} />
            <GuestPhone
              id="gzt-stranger"
              name="A stranger"
              possessive="A stranger’s"
              view={stranger}
              settings={settings}
              status="none"
              stop={stop}
            />
          </div>
        </div>

        <div className="gzt-more">
          <TrySettings
            ref={settingsPanel}
            settings={settings}
            clock={clock}
            sara={sara}
            hydrated={hydrated}
            onSettings={change}
            onClock={setClock}
            onToggle={setRulesOpen}
            onResetRules={resetRules}
          />
        </div>
      </div>
    </section>
  );
}
