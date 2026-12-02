import { useId, type Ref } from "react";
import {
  clockStops,
  demoEvent,
  revealLabel,
  revealOptions,
  stopLabel,
  type DemoSettings,
  type GuestView,
} from "@/lib/gthrz-demo";

/** One labelled row of choices, like the app's own two-button settings. */
export function Choice<T extends string | number>({
  legend,
  hint,
  value,
  options,
  onChange,
  disabled,
  tone,
}: {
  legend: string;
  hint?: string;
  value: T;
  /** An inactive option stays visible but can't be picked. */
  options: { value: T; label: string; inactive?: boolean; title?: string }[];
  onChange: (value: T) => void;
  disabled: boolean;
  /** The selected chip's colour: violet (a host choice) or amber (the address's moment). */
  tone?: "amber";
}) {
  const name = useId();
  return (
    <fieldset className="gzt-choice" disabled={disabled} data-tone={tone}>
      <legend>{legend}</legend>
      <div className="gzt-choice-options">
        {options.map((option) => (
          <label key={option.label} data-inactive={option.inactive || undefined} title={option.title}>
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              disabled={option.inactive}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {hint ? <p className="gzt-choice-hint">{hint}</p> : null}
    </fieldset>
  );
}

/**
 * Free play: the demo clock and the host's privacy settings, the same choices
 * the app's create-event screen offers. Secondary to the story above it.
 */
export function TrySettings({
  ref,
  settings,
  clock,
  sara,
  hydrated,
  onSettings,
  onClock,
  onToggle,
  onResetRules,
}: {
  ref: Ref<HTMLDetailsElement>;
  settings: DemoSettings;
  clock: number;
  sara: GuestView;
  hydrated: boolean;
  onSettings: <K extends keyof DemoSettings>(key: K, value: DemoSettings[K]) => void;
  onClock: (index: number) => void;
  onToggle: (open: boolean) => void;
  onResetRules: () => void;
}) {
  const dbAnswer =
    sara.kind === "event" && sara.address === "shown"
      ? `{ address: "${demoEvent.address}", lat: ${demoEvent.lat}, lng: ${demoEvent.lng} }`
      : "null";

  return (
    <details ref={ref} className="gzt-settings" data-ui="" onToggle={(event) => onToggle(event.currentTarget.open)}>
      <summary>
        <span className="gzt-settings-title">Change the rules</span>
        <span className="gzt-settings-sub">The clock and the host&rsquo;s privacy settings</span>
      </summary>
      <div className="gzt-settings-body">
        <Choice
          legend="Time now"
          tone="amber"
          value={clock}
          options={clockStops.map((stop, index) => ({
            value: index,
            label: stop.short,
            title: `${stopLabel(stop)} · ${stop.note}`,
          }))}
          onChange={onClock}
          disabled={!hydrated}
          hint={`${stopLabel(clockStops[clock])} · ${clockStops[clock].note}`}
        />
        <Choice
          legend="When the exact address unlocks"
          hint={settings.reveal === "now" ? "Unlocked right away." : `Hidden until ${revealLabel(settings.reveal)} the start.`}
          value={settings.reveal}
          options={revealOptions}
          onChange={(v) => onSettings("reveal", v)}
          disabled={!hydrated}
        />
        <Choice
          legend="Who can find the event"
          hint={settings.visibility === "public" ? "Listed in Discover." : `Invite code only: ${demoEvent.code}`}
          value={settings.visibility}
          options={[
            { value: "public", label: "Public" },
            { value: "private", label: "Private" },
          ]}
          onChange={(v) => onSettings("visibility", v)}
          disabled={!hydrated}
        />
        <Choice
          legend="Who gets the exact address"
          hint={
            settings.visibility === "private"
              ? "“All viewers” is for public events only."
              : settings.exactAudience === "going"
                ? "Approved guests, once the time comes."
                : "Anyone who opens the event, once the time comes."
          }
          // A private event can't use "All viewers", so it reads as "Going only" there.
          value={settings.visibility === "private" ? "going" : settings.exactAudience}
          options={[
            { value: "going", label: "Going guests" },
            { value: "all", label: "All viewers", inactive: settings.visibility === "private" },
          ]}
          onChange={(v) => onSettings("exactAudience", v)}
          disabled={!hydrated}
        />
        <div className="gzt-choice-pair">
          <Choice
            legend="Guest names"
            value={settings.names ? "show" : "hide"}
            options={[
              { value: "show", label: "Show" },
              { value: "hide", label: "Hide" },
            ]}
            onChange={(v) => onSettings("names", v === "show")}
            disabled={!hydrated}
          />
          <Choice
            legend="Guest photos"
            value={settings.photos ? "show" : "hide"}
            options={[
              { value: "show", label: "Show" },
              { value: "hide", label: "Hide" },
            ]}
            onChange={(v) => onSettings("photos", v === "show")}
            disabled={!hydrated}
          />
        </div>
        <p className="gzt-choice-hint gzt-settings-note">
          The guest list shows to going guests only when both are on.
        </p>
        <p className="gzt-db">
          <span>For engineers: the database answers Sara&rsquo;s phone with one function.</span>
          <code>get_event_exact_location()</code> → <code data-empty={dbAnswer === "null" || undefined}>{dbAnswer}</code>
        </p>
        <button type="button" className="gzt-reset" onClick={onResetRules} disabled={!hydrated}>
          Reset rules
        </button>
      </div>
    </details>
  );
}
