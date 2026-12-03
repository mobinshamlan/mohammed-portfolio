"use client";

import { useEffect, useRef, useState } from "react";
import {
  approvalNotNeeded,
  clockStops,
  defaultSettings,
  demoEvent,
  explain,
  guestName,
  phoneWhy,
  guestView,
  revealStop,
  revealSkip,
  ruleLine,
  stepStates,
  stopLabel,
  storyBeat,
  type DemoSettings,
  type RsvpStatus,
} from "@/lib/gthrz-demo";
import { useHydrated } from "@/lib/use-hydrated";
import { CheckIcon, ClockIcon, GateMark, PinIcon } from "./icons";
import { AddressBadge, GuestPhone } from "./try/guest-phone";
import { TrySettings } from "./try/settings";

/** The quiet links' short labels for the pinned bar on phones. */
const briefLabels: Record<string, string> = {
  rules: "Rules ↓",
  phones: "Phones ↑",
  decline: "Decline",
  approve: "Approve",
  reset: "Replay",
  restart: "Reset",
};

/** Each beat, with a shorter label for the pinned bar on phones. */
const steps = [
  { text: "Approve Sara", short: "Approve", skipped: "Not needed: all viewers get the address" },
  { text: "Let time pass", short: "Time passes", skipped: "Not needed: no wait" },
  { text: "The exact address unlocks", short: "Unlocks", skipped: "" },
];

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
  // The clock the phones show: it ticks through the hours toward `clock` instead of jumping,
  // so the address flips only once the time has visibly passed. Backward moves are instant.
  const [dial, setDial] = useState(0);
  const [shown, setShown] = useState<"sara" | "stranger">("sara");
  const [rulesOpen, setRulesOpen] = useState(false);
  const primary = useRef<HTMLButtonElement>(null);
  const settingsPanel = useRef<HTMLDetailsElement>(null);
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  // Whether Sara's phone and the Approve row are on screen: the "See the phones"
  // link and the lead line only make sense while they aren't / are.
  const [saraInView, setSaraInView] = useState(true);
  const [leadOn, setLeadOn] = useState(true);
  useEffect(() => {
    const phone = document.getElementById("gzt-sara");
    const actions = host.current?.querySelector(".gzt-actions");
    if (!phone || !actions || typeof IntersectionObserver === "undefined") return;
    const phoneWatch = new IntersectionObserver(([entry]) => setSaraInView(entry.isIntersecting), { threshold: 0.45 });
    const leadWatch = new IntersectionObserver(([entry]) => setLeadOn(entry.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    phoneWatch.observe(phone);
    leadWatch.observe(actions);
    return () => {
      phoneWatch.disconnect();
      leadWatch.disconnect();
    };
  }, []);

  // Narrow screens: the host's card is pinned to the bottom; the phones keep clear of it.
  // Wide screens: the lead from the Approve row to Sara's address row is drawn from these measurements.
  useEffect(() => {
    const node = host.current;
    const root = section.current;
    if (!node || !root || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      root.style.setProperty("--gzt-bar", `${Math.round(node.offsetHeight)}px`);
      const actions = node.querySelector(".gzt-actions");
      const phone = document.getElementById("gzt-sara");
      const row = phone?.querySelector(".gzt-seal");
      if (!actions || !phone || !row) return;
      const a = actions.getBoundingClientRect();
      const p = phone.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      root.style.setProperty("--gzt-run", `${Math.round(p.left - a.right)}px`);
      // The address row can sit above the buttons (mid-width screens): the lead then runs up.
      const drop = Math.round(r.top + r.height / 2 - (a.top + a.height / 2));
      root.style.setProperty("--gzt-drop", `${Math.abs(drop)}px`);
      root.toggleAttribute("data-lead-up", drop < 0);
      root.style.setProperty("--gzt-row", `${Math.round(r.top + r.height / 2 - p.top)}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(root);
    const phone = document.getElementById("gzt-sara");
    if (phone) observer.observe(phone);
    // The phones column is sticky on mid-width screens, so the lead follows the scroll.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (dial === clock) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const jump = still || clock < dial;
    const id = window.setTimeout(() => setDial((d) => (jump ? clock : d + 1)), jump ? 0 : 200);
    return () => window.clearTimeout(id);
  }, [clock, dial]);

  const stop = clockStops[dial];
  const going = demoEvent.alreadyGoing + (status === "going" ? 1 : 0);
  // Sara found the event in Discover, or used the code when it's private.
  const sara = guestView(settings, status, true, stop.hours, going);
  const stranger = guestView(settings, "none", false, stop.hours, going);
  const beat = storyBeat(status, settings, stop.hours);
  const states = stepStates(status, settings, stop.hours);
  const line = explain(status, settings, stop.hours, sara, stranger);
  // Phones show one line in the pinned bar: the fixed rule, or this after a decline.
  const why = phoneWhy(status, settings);
  const skipTo = revealStop(settings.reveal);

  function change<K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) {
    // A private event can't use "All viewers", so switching to Private drops it rather than keeping it quietly.
    setSettings((s) => ({ ...s, [key]: value, ...(key === "visibility" && value === "private" ? { exactAudience: "going" } : {}) }));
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
    setShown("sara");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = still ? "auto" : "smooth";
    requestAnimationFrame(() => {
      const phone = document.getElementById("gzt-sara");
      if (!phone) return;
      // The address row and the badge under the phone are what change; if they're on screen, stay put.
      // On wide screens the address row is the change; if it's in view, the page stays put.
      const narrow = window.matchMedia("(max-width: 999px)").matches;
      const badge = phone.querySelector<HTMLElement>(".gzt-phone-sum");
      const row = (narrow && badge && badge.offsetParent ? badge : phone.querySelector(".gzt-seal")) ?? phone;
      const rect = row.getBoundingClientRect();
      const pinned = narrow ? (host.current?.offsetHeight ?? 0) : 0;
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) * 16 || 68;
      const inView = rect.top >= navH + 8 && rect.bottom <= window.innerHeight - pinned - 8;
      if (inView && !force) return;
      if (byPointer) {
        phone.scrollIntoView({ block: pinned ? "end" : "start", behavior });
        return;
      }
      // A key press: scroll just enough, and only while the focused button stays on screen.
      const delta = rect.bottom - (window.innerHeight - pinned - 16);
      const button = document.activeElement?.getBoundingClientRect();
      if (delta > 0 && (!button || pinned || button.top - delta >= navH + 8)) window.scrollBy({ top: delta, behavior });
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

  type Action = "approve" | "decline" | "undo" | "skip" | "reset" | "restart" | "rules" | "phones";
  const actions: Record<Action, () => void> = {
    approve: () => setStatus("going"),
    decline,
    // Undo puts Approve back where the button was, so focus goes there, not onto Decline.
    undo: () => {
      setStatus("pending");
      requestAnimationFrame(() => primary.current?.focus({ preventScroll: true }));
    },
    skip: () => setClock(skipTo),
    reset: replay,
    restart: resetRules,
    rules: openSettings,
    phones: () => showPhone(true, true),
  };

  type Act = { label: string; run: Action };
  const open = approvalNotNeeded(settings);
  const rulesToggle: Act | null = rulesOpen
    ? saraInView
      ? null
      : { label: "See the phones", run: "phones" }
    : { label: "Change the rules", run: "rules" };
  const skip: Act = { label: `Skip to ${revealSkip(settings.reveal)}`, run: "skip" };

  // One primary, at most one secondary, and small quiet links for the rest.
  let primaryAction: Act;
  let secondaryAction: Act | null = null;
  let quiet: Act[] = [];
  if (status === "declined") {
    primaryAction = { label: "Undo decline", run: "undo" };
    if (open && beat === 2) secondaryAction = skip;
    if (open && beat === 3) quiet = [{ label: "Replay the story", run: "reset" }];
  } else if (open && status === "pending" && beat === 3) {
    // "All viewers", past the reveal: the story is over; approving or declining Sara is a side note.
    // With "Visible now" at the first clock stop there's nothing to replay, so the way back is the rules.
    primaryAction = dial > 0 ? { label: "Replay the story", run: "reset" } : { label: "Reset the rules", run: "restart" };
    quiet = [
      { label: `Approve ${guestName}`, run: "approve" },
      { label: "Decline", run: "decline" },
    ];
  } else if (open && status === "pending") {
    // "All viewers": the address doesn't wait for approval, only for the clock. Sara can
    // still be approved or declined, as a side note.
    if (beat === 2) {
      primaryAction = skip;
      secondaryAction = { label: `Approve ${guestName}`, run: "approve" };
      quiet = [{ label: "Decline", run: "decline" }];
    } else {
      primaryAction = { label: `Approve ${guestName}`, run: "approve" };
      quiet = [{ label: "Decline", run: "decline" }];
    }
  } else if (beat === 1) {
    primaryAction = { label: `Approve ${guestName}`, run: "approve" };
    secondaryAction = { label: "Decline", run: "decline" };
  } else if (beat === 2) {
    primaryAction = skip;
    secondaryAction = { label: "Undo approval", run: "undo" };
  } else {
    primaryAction = { label: "Replay the story", run: "reset" };
    secondaryAction = { label: "Undo approval", run: "undo" };
  }
  // While the clock runs toward the reveal time, Skip has nothing left to do: it says so instead.
  const running = dial < clock && primaryAction.run === "skip";
  // Narrow screens show the rules/phones link in every beat; wide screens hide it in CSS.
  if (rulesToggle && !quiet.some((q) => q.run === rulesToggle.run)) quiet = [...quiet, rulesToggle];

  return (
    <section
      ref={section}
      id="try"
      className="gzp-section gzp-try gzt"
      aria-labelledby="try-title"
      data-beat={beat}
      data-rules={rulesOpen ? "open" : undefined}
      data-lead={leadOn ? undefined : "off"}
    >
      <div className="gzt-head">
        <p className="gzp-kicker">Try it</p>
        <h2 id="try-title" className="gzp-h2">
          Host Pizza Night and watch what each guest sees.
        </h2>
        <p className="gzp-intro gzt-intro">
          <span className="gzt-intro-long">
            You&rsquo;re the host. Approve Sara, let the clock run, and the exact address unlocks on her phone only.{" "}
          </span>
          <span className="gzt-intro-short">
            Approve Sara: at the reveal time, the address unlocks for her only.{" "}
          </span>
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
              <span>{settings.visibility === "public" ? "Asked to join" : `Asked with code ${demoEvent.code}`}</span>
            </span>
            <span className="gzt-req-status" data-status={status}>
              {status === "going" ? <CheckIcon /> : null}
              {statusWords[status]}
            </span>
          </div>

          {/* The host's own view: the address is never hidden from them. */}
          <p className="gzt-you">
            <PinIcon />
            <span>
              As host, you always see <strong>{demoEvent.street}</strong>
            </span>
          </p>

          {/* The rule in one fixed line, so the takeaway doesn't depend on the changing sentence. */}
          <p className="gzt-rule">{ruleLine(settings)}</p>

          <p className="gzt-line" role="status">
            {line}
          </p>

          {/* Phones only: the sentence above is read out; this is its short visible form. */}
          {why ? (
            <p className="gzt-why" aria-hidden="true">
              {why}
            </p>
          ) : null}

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

          {/* Quiet links: before the buttons in reading order; on phones, short labels beside the steps. */}
          {quiet.length ? (
            <div className="gzt-quiet">
              {quiet.map((act) => (
                <button
                  key={act.run}
                  type="button"
                  className="gzt-tertiary"
                  data-for={act.run}
                  disabled={!hydrated}
                  onClick={actions[act.run]}
                >
                  <span className="gzt-full">{act.label}</span>
                  <span className="gzt-brief" aria-hidden="true">
                    {briefLabels[act.run]}
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="gzt-actions">
            <button
              ref={primary}
              type="button"
              className="gzp-btn gzt-primary"
              disabled={!hydrated}
              aria-disabled={running || undefined}
              onClick={(event) => {
                if (running) return;
                actions[primaryAction.run]();
                if (primaryAction.run === "approve" || primaryAction.run === "skip") showPhone(event.detail > 0);
              }}
            >
              {running ? "Fast-forwarding…" : primaryAction.label}
              {primaryAction.run === "skip" && !running ? <span aria-hidden="true">→</span> : null}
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
                ["stranger", "Stranger", stranger],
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
                  <AddressBadge view={view} short />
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
