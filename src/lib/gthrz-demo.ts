/**
 * The Gthrz try-it on its project page: a made-up event, one made-up guest
 * (Sara) and a stranger browsing Discover, with the same visibility rules
 * the app and its database apply.
 *
 * - Exact address: the host always; otherwise the viewer must be allowed
 *   (going, or "All viewers" on a public event) and the reveal time must have
 *   passed. Mirrors get_event_exact_location() and the event screen.
 * - Guest list: the host always; a going guest only when the host shows both
 *   names and photos. Mirrors private.can_view_guest_list().
 * - Private events can only be found with the invite code.
 */

export type RsvpStatus = "none" | "pending" | "going" | "declined";
export type Reveal = "now" | 1 | 2 | 5 | 24;

export type DemoSettings = {
  visibility: "public" | "private";
  reveal: Reveal;
  exactAudience: "going" | "all";
  names: boolean;
  photos: boolean;
};

export const demoEvent = {
  title: "Pizza Night",
  when: "Gathering · SEP 5 · 10:00 PM",
  host: "MO",
  capacity: 7,
  /** Already going before the demo starts, so the count reads like a real event. */
  alreadyGoing: 4,
  code: "K7MPQ4",
  /** Like the app's event screen, guests see the place name only together with the exact address. */
  place: "Al-Yasmin, Riyadh",
  street: "18 Sample St",
  address: "18 Sample St, Al-Yasmin, Riyadh",
  about: "A simple pizza night at home with friends. We’ll order a few pizzas and put a film on.",
} as const;

export const guestName = "Sara";

export const defaultSettings: DemoSettings = {
  visibility: "public",
  reveal: 2,
  exactAudience: "going",
  names: true,
  photos: true,
};

/** The demo clock: hours before the event starts at 10:00 PM on Sep 5. No weekdays, so no year is implied. */
export const clockStops = [
  { hours: 72, date: "Sep 2", time: "10:00", note: "3 days before", short: "3 days" },
  { hours: 24, date: "Sep 4", time: "10:00", note: "1 day before", short: "1 day" },
  { hours: 5, date: "Sep 5", time: "5:00", note: "5 hours before", short: "5h" },
  { hours: 2, date: "Sep 5", time: "8:00", note: "2 hours before", short: "2h" },
  { hours: 1, date: "Sep 5", time: "9:00", note: "1 hour before", short: "1h" },
  { hours: 0, date: "Sep 5", time: "10:00", note: "the event starts", short: "Start" },
] as const;

export type ClockStop = (typeof clockStops)[number];

/** The clock stop where the address opens for a given reveal setting. */
export function revealStop(reveal: Reveal): number {
  if (reveal === "now") return 0;
  return clockStops.findIndex((stop) => stop.hours === reveal);
}

/** "Sep 5, 8:00 PM" for a stop. */
export function stopLabel(stop: ClockStop) {
  return `${stop.date}, ${stop.time} PM`;
}

export const revealOptions: { value: Reveal; label: string }[] = [
  { value: "now", label: "Visible now" },
  { value: 1, label: "1h before" },
  { value: 2, label: "2h before" },
  { value: 5, label: "5h before" },
  { value: 24, label: "1 day before" },
];

/** The app's own wording for the reveal time. */
export function revealLabel(reveal: Reveal) {
  if (reveal === "now") return "now";
  return reveal === 24 ? "1 day before" : `${reveal}h before`;
}

/** The same setting in words for sentences: "2 hours before", "1 day before". Chips keep "2h". */
export function revealWords(reveal: Reveal) {
  if (reveal === "now") return "now";
  if (reveal === 24) return "1 day before";
  return reveal === 1 ? "1 hour before" : `${reveal} hours before`;
}

/** The reveal moment as a clock time, e.g. "8 PM" or "10 PM on Sep 4". */
export function revealTime(reveal: Reveal) {
  if (reveal === "now") return "now";
  if (reveal === 24) return "10 PM on Sep 4";
  return `${10 - reveal} PM`;
}

/** The same moment after "unlocks": "at 8 PM" or "on Sep 4 at 10 PM". */
export function revealAt(reveal: Reveal) {
  if (reveal === "now") return "";
  if (reveal === 24) return "on Sep 4 at 10 PM";
  return `at ${10 - reveal} PM`;
}

/** The same moment on the Skip button: "8 PM" or "Sep 4, 10 PM". */
export function revealSkip(reveal: Reveal) {
  if (reveal === "now") return "now";
  if (reveal === 24) return "Sep 4, 10 PM";
  return `${10 - reveal} PM`;
}

/** The host's rule in one fixed line, following the settings. */
export function ruleLine(settings: DemoSettings) {
  const who = approvalNotNeeded(settings) ? "Anyone who opens the event gets" : "Going guests get";
  const when = settings.reveal === "now" ? "right away" : `${revealWords(settings.reveal)} the start`;
  return `${who} the exact address ${when}.`;
}

/**
 * The pinned bar on phones has room for one line under the steps: the fixed
 * rule, or this when the rule doesn't cover what just happened (a decline).
 * With "All viewers" on, the rule itself already says anyone gets the address.
 */
export function phoneWhy(status: RsvpStatus, settings: DemoSettings): string | null {
  if (status === "declined" && !approvalNotNeeded(settings)) return "You declined Sara: her phone shows no location.";
  return null;
}

export type GuestView =
  | { kind: "hidden-event" }
  | {
      kind: "event";
      address: "shown" | "going-only" | "later";
      guestList: "shown" | "hidden-by-host" | "going-only";
      action: "request" | "waiting" | "going" | "declined";
      going: number;
    };

export function guestView(
  settings: DemoSettings,
  status: RsvpStatus,
  hasCode: boolean,
  hoursBefore: number,
  going: number,
): GuestView {
  // A private event is invisible without the code or an existing request.
  if (settings.visibility === "private" && !hasCode && status === "none") {
    return { kind: "hidden-event" };
  }
  const revealed = settings.reveal === "now" || hoursBefore <= settings.reveal;
  const allowed =
    status === "going" || (settings.exactAudience === "all" && settings.visibility === "public");
  const address = !allowed ? "going-only" : revealed ? "shown" : "later";
  const guestList = !(settings.names && settings.photos) ? "hidden-by-host" : status !== "going" ? "going-only" : "shown";
  const action =
    status === "going"
      ? "going"
      : status === "pending"
        ? "waiting"
        : status === "declined"
          ? "declined"
          : "request";
  return { kind: "event", address, guestList, action, going };
}

/** The story's three beats: approve, let time pass, the address unlocks. */
export type Beat = 1 | 2 | 3;

/** "All viewers" on a public event: approval no longer gates the exact address. */
export function approvalNotNeeded(settings: DemoSettings) {
  return settings.exactAudience === "all" && settings.visibility === "public";
}

export function storyBeat(status: RsvpStatus, settings: DemoSettings, hoursBefore: number): Beat {
  if (status !== "going" && !approvalNotNeeded(settings)) return 1;
  const onTime = settings.reveal === "now" || hoursBefore <= settings.reveal;
  return onTime ? 3 : 2;
}

export type StepState = "todo" | "current" | "done" | "skipped";

/** Each beat's state, with a beat skipped when a setting makes it moot. */
export function stepStates(status: RsvpStatus, settings: DemoSettings, hoursBefore: number): [StepState, StepState, StepState] {
  const beat = storyBeat(status, settings, hoursBefore);
  const first: StepState = approvalNotNeeded(settings) ? "skipped" : status === "going" ? "done" : "current";
  const second: StepState =
    settings.reveal === "now" ? "skipped" : beat === 3 ? "done" : beat === 2 ? "current" : "todo";
  const third: StepState = beat === 3 ? "done" : "todo";
  return [first, second, third];
}

/** One plain sentence on what Sara and a stranger see right now. */
export function explain(
  status: RsvpStatus,
  settings: DemoSettings,
  hoursBefore: number,
  sara: GuestView,
  stranger: GuestView,
): string {
  const onTime = settings.reveal === "now" || hoursBefore <= settings.reveal;
  const time = revealTime(settings.reveal);
  const allViewers = approvalNotNeeded(settings);

  // "All viewers": approval no longer gates the exact address, only the clock does.
  if (allViewers) {
    const saraToo = status === "declined" ? "even Sara, whom you declined" : status === "going" ? "Sara included" : "approved or not";
    if (onTime) {
      const since = settings.reveal === "now" ? "“All viewers” is on, so" : `It’s past ${time} and “All viewers” is on, so`;
      return `${since} anyone who opens the event sees the exact address, ${saraToo}.`;
    }
    return `“All viewers” is on, so anyone who opens the event gets the exact address at ${time}, ${saraToo}.`;
  }

  const strangerSees =
    stranger.kind === "hidden-event" ? "A stranger can’t even find the event." : "A stranger still sees no location.";
  if (status === "declined") {
    return "You declined Sara. Her phone shows no location, and says she can request again.";
  }
  if (status === "pending") {
    return settings.reveal === "now"
      ? "Sara asked to join. Approve her and her phone shows the exact address right away."
      : "Sara asked to join. Until you approve her, her phone shows no location.";
  }
  if (status === "none") {
    return `Sara hasn’t asked to join yet. ${strangerSees}`;
  }
  if (sara.kind === "event" && sara.address === "later") {
    return `Sara is going. The exact address stays hidden until ${time}, ${revealWords(settings.reveal)} the start.`;
  }
  if (settings.reveal === "now") {
    return `No wait: Sara sees the exact address as soon as you approve her. ${strangerSees}`;
  }
  // Approved after the reveal time: no "since", the address showed the moment she was approved.
  if (hoursBefore < settings.reveal) {
    return "The reveal time has passed, so Sara sees the exact address as soon as you approve her.";
  }
  return `Since ${time}, Sara’s phone shows the exact address. ${strangerSees}`;
}
