/**
 * The Gthrz try-it on its project page: a made-up event, three made-up
 * guests, and the same visibility rules the app and its database apply.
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

export type DemoGuest = {
  id: string;
  name: string;
  initial: string;
  tone: string;
  /** How they found the event. */
  via: "discover" | "code";
};

export const demoEvent = {
  title: "Pizza Night",
  when: "Gathering · Sun · SEP 5 · 10:00 PM",
  host: "MO",
  capacity: 7,
  /** Already going before the demo starts, so the count reads like a real event. */
  alreadyGoing: 4,
  code: "K7MPQ4",
  address: "18 Sample St, Al-Yasmin, Riyadh",
  about: "A simple pizza night at home with friends. We’ll order a few pizzas and put a film on.",
} as const;

export const demoGuests: DemoGuest[] = [
  { id: "sara", name: "Sara", initial: "S", tone: "2", via: "discover" },
  { id: "omar", name: "Omar", initial: "O", tone: "3", via: "code" },
  { id: "lina", name: "Lina", initial: "L", tone: "4", via: "discover" },
];

export const defaultSettings: DemoSettings = {
  visibility: "public",
  reveal: 2,
  exactAudience: "going",
  names: true,
  photos: true,
};

/** The demo clock: hours before the event starts at 10:00 PM on Sunday. */
export const clockStops = [
  { hours: 72, label: "Thu 10:00 PM", note: "3 days before" },
  { hours: 24, label: "Sat 10:00 PM", note: "1 day before" },
  { hours: 5, label: "Sun 5:00 PM", note: "5 hours before" },
  { hours: 2, label: "Sun 8:00 PM", note: "2 hours before" },
  { hours: 1, label: "Sun 9:00 PM", note: "1 hour before" },
  { hours: 0, label: "Sun 10:00 PM", note: "Event starts" },
] as const;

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

/** When the address opens up, as a clock time on the demo's Sunday. */
export function revealClock(reveal: Reveal) {
  if (reveal === "now") return "as soon as they can see it";
  if (reveal === 24) return "at 10:00 PM on Saturday";
  return `at ${10 - reveal}:00 PM on Sunday`;
}

/** The reveal moment as a short clock label, e.g. "8:00 PM Sun". */
export function revealShort(reveal: Reveal) {
  if (reveal === "now") return "now";
  if (reveal === 24) return "10:00 PM Sat";
  return `${10 - reveal}:00 PM Sun`;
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
  const guestList =
    status !== "going" ? "going-only" : settings.names && settings.photos ? "shown" : "hidden-by-host";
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
