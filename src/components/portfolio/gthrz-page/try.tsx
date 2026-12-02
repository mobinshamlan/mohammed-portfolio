"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  clockStops,
  defaultSettings,
  demoEvent,
  demoGuests,
  guestView,
  revealClock,
  revealLabel,
  revealOptions,
  revealShort,
  type DemoSettings,
  type GuestView,
  type RsvpStatus,
} from "@/lib/gthrz-demo";
import { publicUrl } from "@/lib/site";
import { useHydrated } from "@/lib/use-hydrated";
import { IPhone } from "../proof/iphone";
import { CheckIcon, ClockIcon, GateMark, LockIcon, PinIcon } from "./icons";

type Statuses = Record<string, RsvpStatus>;

const BROWSER = "browser";
const startStatuses: Statuses = { sara: "pending", omar: "pending", lina: "pending" };

const statusWords: Record<RsvpStatus, string> = {
  none: "No request",
  pending: "Waiting",
  going: "Approved · going",
  declined: "Declined",
};

/** One labelled row of choices, like the app's own two-button settings. */
function Choice<T extends string | number>({
  id,
  legend,
  hint,
  value,
  options,
  onChange,
  disabled,
}: {
  id?: string;
  legend: string;
  hint: string;
  value: T;
  /** An inactive option stays visible but can't be picked. */
  options: { value: T; label: string; inactive?: boolean }[];
  onChange: (value: T) => void;
  disabled: boolean;
}) {
  return (
    <fieldset id={id} className="gzp-choice" disabled={disabled}>
      <legend>{legend}</legend>
      <div className="gzp-choice-options" data-count={options.length}>
        {options.map((option) => (
          <label key={option.label} data-inactive={option.inactive || undefined}>
            <input
              type="radio"
              name={legend}
              checked={option.value === value}
              disabled={option.inactive}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      <p className="gzp-choice-hint">{hint}</p>
    </fieldset>
  );
}

/** `today`: the demo clock's date, since the status bar shows only the hour. */
function GuestScreen({ view, settings, today }: { view: GuestView; settings: DemoSettings; today: string }) {
  if (view.kind === "hidden-event") {
    return (
      <div className="gzp-screen-empty">
        <LockIcon />
        <p className="gzp-screen-empty-title">No event to show</p>
        <p>Pizza Night is private. Only people with the invite code can find it, so it isn&rsquo;t in Discover.</p>
        <p className="gzp-screen-code">Join with code</p>
      </div>
    );
  }

  const addressLine: Record<typeof view.address, ReactNode> = {
    shown: (
      <>
        <PinIcon />
        <span>{demoEvent.address}</span>
      </>
    ),
    "going-only": (
      <>
        <LockIcon />
        <span>Visible to going guests only</span>
      </>
    ),
    later: (
      <>
        <ClockIcon />
        <span>Location revealed {revealLabel(settings.reveal)}</span>
      </>
    ),
  };

  const action: Record<typeof view.action, ReactNode> = {
    request: "Request to join",
    waiting: "Waiting for approval",
    going: (
      <>
        <CheckIcon /> Going
      </>
    ),
    declined: "Declined by host · Request again",
  };

  return (
    <div className="gzp-screen">
      <Image
        className="gzp-screen-cover"
        src={publicUrl("/images/projects/gthrz/pizza-night-cover.webp")}
        alt=""
        width={344}
        height={344}
      />
      <div className="gzp-screen-body">
        <ul className="gzp-screen-chips" aria-label="Event details">
          <li>
            <span className="vb-sr">Host: </span>
            {demoEvent.host}
          </li>
          <li>{settings.visibility === "public" ? "Public" : "Private"}</li>
          <li>Approval</li>
          <li>
            {view.going}/{demoEvent.capacity}
          </li>
        </ul>
        <p className="gzp-screen-today">Today · {today}</p>
        <p className="gzp-screen-title">{demoEvent.title}</p>
        <p className="gzp-screen-when">{demoEvent.when}</p>
        <p className="gzp-screen-where" data-state={view.address}>
          {addressLine[view.address]}
        </p>
        <div className="gzp-screen-guests">
          <p className="gzp-screen-label">Guests</p>
          {view.guestList === "shown" ? (
            <Image
              className="gzp-screen-faces"
              src={publicUrl("/images/projects/gthrz/pizza-night-guests.webp")}
              alt="Guest photos"
              width={174}
              height={37}
            />
          ) : (
            <p className="gzp-screen-muted">
              {view.guestList === "hidden-by-host" ? "The host hides the guest list" : "Shown to going guests"}
            </p>
          )}
        </div>
        <p className="gzp-screen-about">{demoEvent.about}</p>
      </div>
      <p className="gzp-screen-action" data-state={view.action}>
        {action[view.action]}
      </p>
    </div>
  );
}

/** The plain-words reason for what the selected guest sees right now. */
function explain(view: GuestView, name: string, settings: DemoSettings, status: RsvpStatus) {
  if (view.kind === "hidden-event") {
    return "Private event: only people with the code can find it.";
  }
  const who = name === "" ? "A stranger" : name;
  if (view.address === "shown") {
    if (status === "going") {
      return settings.reveal === "now" ? `${who} is going, and you share it now.` : `${who} is going, and it's past the reveal time.`;
    }
    return `"All viewers" is on, so anyone sees it.`;
  }
  if (view.address === "later") {
    return `${who} sees it ${revealClock(settings.reveal)}.`;
  }
  if (status === "pending") return `${who} is waiting for you to approve.`;
  if (status === "declined") return `You declined ${who}.`;
  return `${who} hasn't asked to join.`;
}

export function GthrzTry() {
  const hydrated = useHydrated();
  const [settings, setSettings] = useState<DemoSettings>(defaultSettings);
  const [statuses, setStatuses] = useState<Statuses>(startStatuses);
  const [clock, setClock] = useState(0);
  const [viewer, setViewer] = useState("sara");
  const [visited, setVisited] = useState({ clock: false, browser: false });
  const phone = useRef<HTMLDivElement>(null);
  // Phones: while the privacy settings are on screen, a small bar at the bottom repeats the result.
  const settingsPanel = useRef<HTMLDivElement>(null);
  const [settingsInView, setSettingsInView] = useState(false);
  // Approve and Decline swap places with Undo, so focus follows to the button that replaced them.
  const requestButtons = useRef(new Map<string, HTMLButtonElement>());
  const [focusNext, setFocusNext] = useState<{ id: string; to: "approve" | "undo"; n: number } | null>(null);

  useEffect(() => {
    const node = settingsPanel.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setSettingsInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // preventScroll: on phones the page is scrolling to the guest's phone.
    if (focusNext) requestButtons.current.get(`${focusNext.id}-${focusNext.to}`)?.focus({ preventScroll: true });
  }, [focusNext]);

  const requestRef = (id: string, to: "approve" | "decline" | "undo") => (node: HTMLButtonElement | null) => {
    if (node) requestButtons.current.set(`${id}-${to}`, node);
    else requestButtons.current.delete(`${id}-${to}`);
  };

  const hours = clockStops[clock].hours;
  const going = demoEvent.alreadyGoing + Object.values(statuses).filter((s) => s === "going").length;
  const guest = demoGuests.find((g) => g.id === viewer);
  const status: RsvpStatus = guest ? statuses[guest.id] : "none";
  const view = guestView(settings, status, guest?.via === "code", hours, going);
  const why = explain(view, guest?.name ?? "", settings, status);
  // The two conditions the database checks, drawn as "allowed + on time = address".
  const allowed = status === "going" || (settings.exactAudience === "all" && settings.visibility === "public");
  const onTime = settings.reveal === "now" || hours <= settings.reveal;
  const allowedLabel = allowed
    ? status === "going"
      ? "Going"
      : "All viewers"
    : status === "pending"
      ? "Waiting"
      : status === "declined"
        ? "Declined"
        : "Not going";
  const timeLabel = settings.reveal === "now" ? "Shared now" : `${onTime ? "After" : "Before"} ${revealShort(settings.reveal)}`;
  const dbAnswer =
    view.kind === "event" && view.address === "shown"
      ? `{ "location_address": "${demoEvent.address}", "location_lat": ${demoEvent.lat}, "location_lng": ${demoEvent.lng} }`
      : "null";

  function change<K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) {
    // The page stays still: on phones the bottom result bar shows the answer.
    setSettings((s) => ({ ...s, [key]: value }));
  }

  const tasks = [
    { done: statuses.sara === "going", text: "Approve Sara" },
    { done: visited.clock && (settings.reveal === "now" || hours <= settings.reveal), text: "Move the clock past the reveal time" },
    { done: visited.browser, text: "Look as a stranger" },
  ];
  // The first two steps are done, so point at the last one.
  const cueBrowser = tasks[0].done && tasks[1].done && !visited.browser;

  /** `byPointer`: a tap or click. Keyboard presses keep the page still so the focused button stays visible. */
  function decide(id: string, next: RsvpStatus, byPointer: boolean) {
    setStatuses((s) => ({ ...s, [id]: next }));
    setViewer(id);
    setFocusNext((f) => ({ id, to: next === "pending" ? "approve" : "undo", n: (f?.n ?? 0) + 1 }));
    // Phones: the guest's phone sits far below the requests, so a tap brings it into view.
    // Scrolling only; focus stays on the request row.
    if (byPointer && window.matchMedia("(max-width: 699px)").matches) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => phone.current?.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }));
    }
  }

  function reset() {
    setSettings(defaultSettings);
    setStatuses(startStatuses);
    setClock(0);
    setViewer("sara");
    setVisited({ clock: false, browser: false });
  }

  const viewers = [...demoGuests.map((g) => ({ id: g.id, label: g.name })), { id: BROWSER, label: "A stranger" }];
  const reveal = settings.reveal;

  return (
    <section id="try" className="gzp-section gzp-try" aria-labelledby="try-title">
      <div className="gzp-try-head">
        <p className="gzp-kicker">Try it</p>
        <h2 id="try-title" className="gzp-h2">
          Host Pizza Night and watch what each guest sees.
        </h2>
        <p className="gzp-intro">
          Sample event, sample guests, the app&rsquo;s real rules.
        </p>
        <ol className="gzp-tasks" aria-label="Things to try">
          {tasks.map((task, index) => (
            <li key={task.text} data-done={task.done || undefined}>
              <span className="gzp-task-mark" aria-hidden="true">
                {task.done ? <CheckIcon /> : index + 1}
              </span>
              {task.text}
              {task.done ? <span className="vb-sr"> (done)</span> : null}
            </li>
          ))}
        </ol>
      </div>

      <div className="gzp-try-grid">
        <div className="gzp-panel gzp-requests" data-ui="">
          <p className="gzp-panel-head">
            <GateMark />
            <span>Requests to join</span>
            <span className="gzp-sample">Sample</span>
          </p>
          <ul className="gzp-request-list">
            {demoGuests.map((g) => {
              const s = statuses[g.id];
              return (
                <li key={g.id} data-status={s} data-viewing={viewer === g.id || undefined}>
                  <span className="gzp-avatar" data-tone={g.tone} aria-hidden="true">
                    {g.initial}
                  </span>
                  <span className="gzp-request-who">
                    <strong>{g.name}</strong>
                    <span>{g.via === "code" ? `Used invite code ${demoEvent.code}` : "Found it in Discover"}</span>
                    <span className="gzp-request-status" data-status={s}>
                      {statusWords[s]}
                    </span>
                  </span>
                  <span className="gzp-request-actions">
                    {s === "pending" ? (
                      <>
                        <button
                          type="button"
                          className="gzp-mini"
                          data-tone="violet"
                          ref={requestRef(g.id, "approve")}
                          disabled={!hydrated}
                          onClick={(event) => decide(g.id, "going", event.detail > 0)}
                        >
                          Approve<span className="vb-sr"> {g.name}</span>
                        </button>
                        <button
                          type="button"
                          className="gzp-mini"
                          ref={requestRef(g.id, "decline")}
                          disabled={!hydrated}
                          onClick={(event) => decide(g.id, "declined", event.detail > 0)}
                        >
                          Decline<span className="vb-sr"> {g.name}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="gzp-mini"
                        ref={requestRef(g.id, "undo")}
                        disabled={!hydrated}
                        onClick={(event) => decide(g.id, "pending", event.detail > 0)}
                      >
                        Undo<span className="vb-sr"> for {g.name}</span>
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="gzp-panel-foot">
            {going} of {demoEvent.capacity} places taken
          </p>
        </div>

        <div className="gzp-viewer">
          <div className="gzp-clock">
            <div className="gzp-clock-top">
              <label htmlFor="gzp-clock" className="gzp-clock-label">
                <ClockIcon />
                Time now
              </label>
              {/* Visual only: the slider's value text already says it. */}
              <output htmlFor="gzp-clock" aria-hidden="true">
                <strong>{clockStops[clock].label}</strong> · {clockStops[clock].note}
              </output>
            </div>
            <input
              id="gzp-clock"
              type="range"
              min={0}
              max={clockStops.length - 1}
              step={1}
              value={clock}
              disabled={!hydrated}
              aria-label="Time now"
              aria-valuetext={`${clockStops[clock].label}, ${clockStops[clock].note}`}
              onChange={(event) => {
                setClock(Number(event.target.value));
                setVisited((v) => ({ ...v, clock: true }));
              }}
              style={{ "--gzp-fill": `${(clock / (clockStops.length - 1)) * 100}%` } as React.CSSProperties}
            />
            <div className="gzp-clock-scale" aria-hidden="true">
              {clockStops.map((stop) => (
                <span
                  key={stop.hours}
                  data-reveal={reveal !== "now" && stop.hours === reveal ? "true" : undefined}
                >
                  {stop.hours === 0 ? "Start" : stop.hours >= 24 ? `${stop.hours / 24}d` : `${stop.hours}h`}
                </span>
              ))}
            </div>
            <a className="gzp-clock-jump" href="#gzp-reveal">
              Change reveal time <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="gzp-view-as" role="radiogroup" aria-label="See the event as">
            <span className="gzp-view-as-label" aria-hidden="true">
              See it as
            </span>
            {viewers.map((v) => (
              <label key={v.id} data-cue={(v.id === BROWSER && cueBrowser) || undefined}>
                <input
                  type="radio"
                  name="gzp-viewer"
                  checked={viewer === v.id}
                  disabled={!hydrated}
                  onChange={() => {
                    setViewer(v.id);
                    if (v.id === BROWSER) setVisited((s) => ({ ...s, browser: true }));
                  }}
                />
                <span>{v.label}</span>
              </label>
            ))}
          </div>

          <div className="gzp-why">
            {/* Only the short result is announced; the check and the database line stay quiet. */}
            <p className="vb-sr" role="status">
              {guest?.name ?? "A stranger"}:{" "}
              {view.kind === "event" ? (view.address === "shown" ? "address shown." : "address hidden.") : "event hidden."}{" "}
              {why}
            </p>
            {view.kind === "event" ? (
              <ol className="gzp-eq" aria-label="Address check">
                <li className="gzp-eq-allowed" data-ok={allowed || undefined}>
                  {allowed ? <CheckIcon /> : <LockIcon />}
                  {allowedLabel}
                  <span className="vb-sr">{allowed ? ": allowed" : ": not allowed"}</span>
                </li>
                <li className="gzp-eq-op" aria-hidden="true">+</li>
                <li className="gzp-eq-time" data-ok={onTime || undefined}>
                  {onTime ? <CheckIcon /> : <ClockIcon />}
                  {timeLabel}
                  <span className="vb-sr">{onTime ? ": reveal time passed" : ": too early"}</span>
                </li>
                <li className="gzp-eq-op gzp-eq-equals" aria-hidden="true">=</li>
                <li className="gzp-eq-result" data-ok={view.address === "shown" || undefined}>
                  {view.address === "shown" ? <PinIcon /> : <LockIcon />}
                  {view.address === "shown" ? "Address shown" : "Address hidden"}
                </li>
              </ol>
            ) : null}
            <p aria-hidden="true">{why}</p>
            <p className="gzp-why-db">
              <span>Database</span>
              <code>get_event_exact_location()</code> → <code data-empty={dbAnswer === "null" || undefined}>{dbAnswer}</code>
            </p>
          </div>

          {/* Phones: the check's answer right above the phone the page scrolls to.
              Visual only; the status line above already announces it. */}
          {view.kind === "event" ? (
            <p className="gzp-phone-eq" aria-hidden="true" data-ok={view.address === "shown" || undefined}>
              <span>{allowedLabel}</span> + <span>{timeLabel}</span> ={" "}
              <strong>
                {view.address === "shown" ? <PinIcon /> : <LockIcon />}
                {view.address === "shown" ? "Address shown" : "Address hidden"}
              </strong>
            </p>
          ) : null}

          <div ref={phone} className="gzp-viewer-phone">
            <IPhone
              time={clockStops[clock].time}
              label={guest ? `${guest.name}’s phone` : "A stranger’s phone"}
              screenProps={{
                className: "gzp-phone-screen",
                role: "group",
                "aria-label": `What ${guest?.name ?? "a stranger"} sees`,
              }}
            >
              <GuestScreen view={view} settings={settings} today={clockStops[clock].date} />
            </IPhone>
          </div>

        </div>

        <div ref={settingsPanel} className="gzp-panel gzp-settings" data-ui="">
          <p className="gzp-panel-head">
            <span>Event privacy</span>
            <span className="gzp-panel-sub">Based on the app&rsquo;s choices</span>
          </p>
          <Choice
            legend="Who can join"
            hint={settings.visibility === "public" ? "Shown in Discover." : `Code only: ${demoEvent.code}`}
            value={settings.visibility}
            options={[
              { value: "public", label: "Public" },
              { value: "private", label: "Private" },
            ]}
            onChange={(v) => change("visibility", v)}
            disabled={!hydrated}
          />
          <Choice
            id="gzp-reveal"
            legend="When do guests see the address?"
            hint={reveal === "now" ? "Shown right away." : `Hidden until ${revealLabel(reveal)}.`}
            value={reveal}
            options={revealOptions}
            onChange={(v) => change("reveal", v)}
            disabled={!hydrated}
          />
          <Choice
            legend="Who sees exact location"
            hint={
              settings.visibility === "private"
                ? "All viewers: only on public events."
                : settings.exactAudience === "going"
                  ? "Going guests only."
                  : "Anyone, on a public event."
            }
            // A private event can't use "All viewers", so it reads as "Going only" there.
            value={settings.visibility === "private" ? "going" : settings.exactAudience}
            options={[
              { value: "all", label: "All viewers", inactive: settings.visibility === "private" },
              { value: "going", label: "Going only" },
            ]}
            onChange={(v) => change("exactAudience", v)}
            disabled={!hydrated}
          />
          <div className="gzp-choice-pair">
            <Choice
              legend="Guest names"
              hint={settings.names ? "Shown to going guests." : "Hidden."}
              value={settings.names ? "show" : "hide"}
              options={[
                { value: "show", label: "Show" },
                { value: "hide", label: "Hide" },
              ]}
              onChange={(v) => change("names", v === "show")}
              disabled={!hydrated}
            />
            <Choice
              legend="Guest photos"
              hint={settings.photos ? "Shown to going guests." : "Hidden."}
              value={settings.photos ? "show" : "hide"}
              options={[
                { value: "show", label: "Show" },
                { value: "hide", label: "Hide" },
              ]}
              onChange={(v) => change("photos", v === "show")}
              disabled={!hydrated}
            />
          </div>
          <button type="button" className="gzp-reset" onClick={reset} disabled={!hydrated}>
            Start over
          </button>
        </div>
      </div>

      {/* Phones: the result pinned to the bottom while the settings are on screen.
          Visual only; the status line already announces each change. */}
      <div className="gzp-result-bar" aria-hidden="true" data-show={settingsInView || undefined}>
        {view.kind === "event" ? (
          <p className="gzp-result-bar-eq" data-ok={view.address === "shown" || undefined}>
            <span>{allowedLabel}</span> + <span>{timeLabel}</span> ={" "}
            <strong>
              {view.address === "shown" ? <PinIcon /> : <LockIcon />}
              {view.address === "shown" ? "Address shown" : "Address hidden"}
            </strong>
          </p>
        ) : (
          <p className="gzp-result-bar-eq">
            <strong>
              <LockIcon />
              Event hidden
            </strong>
          </p>
        )}
      </div>
    </section>
  );
}
