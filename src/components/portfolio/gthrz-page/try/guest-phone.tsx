import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { demoEvent, revealAt, type ClockStop, type DemoSettings, type GuestView, type RsvpStatus } from "@/lib/gthrz-demo";
import { publicUrl } from "@/lib/site";
import { IPhone } from "../../proof/iphone";
import { CheckIcon, ClockIcon, LockIcon, PinIcon } from "../icons";

/** The one-word reading of a phone: what it shows of the address. */
export function addressState(view: GuestView): "shown" | "hidden" | "no-event" {
  if (view.kind === "hidden-event") return "no-event";
  return view.address === "shown" ? "shown" : "hidden";
}

export const addressWords: Record<ReturnType<typeof addressState>, string> = {
  shown: "Exact address unlocked",
  hidden: "Exact address hidden",
  "no-event": "Can’t see the event",
};

const shortWords: Record<ReturnType<typeof addressState>, string> = {
  shown: "Unlocked",
  hidden: "Hidden",
  "no-event": "No event",
};

/** The small badge that sums a phone up: pin in amber, or a lock. `short` for tight rows. */
export function AddressBadge({ view, short }: { view: GuestView; short?: boolean }) {
  const state = addressState(view);
  return (
    <span className="gzt-badge" data-state={state}>
      {state === "shown" ? <PinIcon /> : <LockIcon />}
      {short ? shortWords[state] : addressWords[state]}
    </span>
  );
}

/**
 * The app's event screen as a guest sees it. The address row is a card that
 * stays sealed (grey, lock or clock) and flips open in amber when the rules allow.
 */
function Screen({
  view,
  settings,
  status,
  stop,
  who,
}: {
  view: GuestView;
  settings: DemoSettings;
  status: RsvpStatus;
  stop: ClockStop;
  who: string;
}) {
  if (view.kind === "hidden-event") {
    return (
      <div className="gzt-screen-empty">
        <LockIcon />
        <p className="gzt-screen-empty-title">No event to show</p>
        <p>Pizza Night is private. It isn&rsquo;t listed in Discover, so {who} can&rsquo;t find it.</p>
        <p className="gzt-screen-code">Join with code</p>
      </div>
    );
  }

  // Why it's hidden, in this viewer's terms: the app's rule, read for them.
  // Once the reveal time has passed, only approval is missing.
  const timePassed = settings.reveal === "now" || stop.hours <= settings.reveal;
  const at = timePassed ? "" : ` ${revealAt(settings.reveal)}`;
  const sealed: Record<"going-only" | "later", ReactNode> = {
    "going-only": (
      <>
        {status === "pending" ? <ClockIcon /> : <LockIcon />}
        <span className="gzt-seal-text">
          {status === "pending"
            ? `Unlocks${at} once approved`
            : status === "declined"
              ? "Hidden · declined"
              : "Going guests only"}
        </span>
      </>
    ),
    later: (
      <>
        <ClockIcon />
        <span className="gzt-seal-text">Unlocks{at}</span>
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
    declined: "Declined · Request again",
  };

  return (
    <div className="gzt-screen">
      <div className="gzt-screen-nav" aria-hidden="true">
        <span className="gzt-screen-back">‹ Back</span>
        <span className="gzt-screen-dot" />
        <span className="gzt-screen-dot" />
      </div>
      <div className="gzt-screen-body">
        <Image
          className="gzt-screen-cover"
          src={publicUrl("/images/projects/gthrz/pizza-night-cover.webp")}
          alt=""
          width={344}
          height={344}
        />
        <ul className="gzt-screen-chips" aria-label="Event details">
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
        <p className="gzt-screen-title">{demoEvent.title}</p>
        <p className="gzt-screen-when">{demoEvent.when}</p>
        {/* The area is on the event for everyone; only the street and pin are sealed. */}
        <p className="gzt-screen-place">{demoEvent.place}</p>
        {/* Both faces are in the DOM so the flip is a transform; only the facing one is read. */}
        <div className="gzt-seal" data-open={view.address === "shown" || undefined}>
          <p className="gzt-seal-face gzt-seal-closed" aria-hidden={view.address === "shown" || undefined}>
            <span className="gzt-seal-key">Exact address</span>
            {sealed[view.address === "shown" ? "later" : view.address]}
            {/* The same strip of streets, greyed: the area is known, the exact spot is a dashed ring. */}
            <span className="gzt-map" data-sealed="" aria-hidden="true">
              <span className="gzt-area">
                <LockIcon />
              </span>
            </span>
          </p>
          <p className="gzt-seal-face gzt-seal-open" aria-hidden={view.address !== "shown" || undefined}>
            <span className="gzt-seal-key">Exact address</span>
            <span className="gzt-street">{demoEvent.street}</span>
            {/* A strip of map under the street, with the pin dropping onto it. */}
            <span className="gzt-map" aria-hidden="true">
              <span className="gzt-pin">
                <span className="gzt-pin-ripple" />
                <PinIcon />
              </span>
            </span>
          </p>
          {/* The unlock: the logo's violet gate bar slides back and two doors swing open onto the amber address. */}
          <span className="gzt-gate" aria-hidden="true">
            <span className="gzt-door" data-side="l" />
            <span className="gzt-door" data-side="r" />
            <span className="gzt-bolt" />
          </span>
        </div>
        <div className="gzt-screen-guests">
          <p className="gzt-screen-label">Guests</p>
          {view.guestList === "shown" ? (
            <Image
              className="gzt-screen-faces"
              src={publicUrl("/images/projects/gthrz/pizza-night-guests.webp")}
              alt="Guest photos"
              width={174}
              height={37}
            />
          ) : (
            <p className="gzt-screen-muted">
              {view.guestList === "hidden-by-host" ? "Hidden by the host" : "Only going guests see who’s coming"}
            </p>
          )}
        </div>
        <p className="gzt-screen-about">{demoEvent.about}</p>
      </div>
      <p className="gzt-screen-action" data-state={view.action}>
        {action[view.action]}
      </p>
    </div>
  );
}

export function GuestPhone({
  id,
  name,
  possessive,
  view,
  settings,
  status,
  stop,
}: {
  id: string;
  /** "Sara" or "A stranger": for the label and the screen reader name. */
  name: string;
  /** "Sara’s" or "A stranger’s". */
  possessive: string;
  view: GuestView;
  settings: DemoSettings;
  status: RsvpStatus;
  stop: ClockStop;
}) {
  const state = addressState(view);
  // The gate opens once per unlock: `fresh` is on for the moment the address opens, so
  // showing the phone again later (the tabs on phones) lands on the open card at once.
  const open = state === "shown";
  const [wasOpen, setWasOpen] = useState(open);
  const [fresh, setFresh] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setFresh(open);
  }
  useEffect(() => {
    if (!fresh) return;
    const id = window.setTimeout(() => setFresh(false), 1800);
    return () => window.clearTimeout(id);
  }, [fresh]);
  return (
    <div className="gzt-phone" id={id} data-who={id.replace("gzt-", "")} data-state={state} data-fresh={fresh || undefined}>
      <IPhone
        time={stop.time}
        label={`${possessive} phone`}
        screenProps={{
          className: "gzt-ip-screen",
          role: "group",
          "aria-label": `What ${name.toLowerCase() === "sara" ? name : name.toLowerCase()} sees`,
        }}
      >
        <Screen view={view} settings={settings} status={status} stop={stop} who={name === "Sara" ? "she" : "they"} />
      </IPhone>
      <p className="gzt-phone-sum">
        <AddressBadge view={view} />
      </p>
    </div>
  );
}
