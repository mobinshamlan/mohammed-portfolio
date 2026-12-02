/** Small line icons for the Gthrz page. All are decorative; the text beside them carries the meaning. */

/** The logo's gate: the host's violet bar with the waiting guest's dot. */
export function GateMark() {
  return (
    <svg className="gzp-gate-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M16.8 7.7A6.25 6.25 0 1 0 18.25 12" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M18.25 12H12.75" stroke="var(--gzp-violet)" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="18.25" cy="5.75" r="1.3" fill="var(--gzp-violet)" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z" />
    </svg>
  );
}

export function PinIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 21c-4.4-5.2-7-9-7-12a7 7 0 0 1 14 0c0 3-2.6 6.8-7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function ClockIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function SparkIcon() {
  return (
    <svg className="gzp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 3.5 13.8 10.2 20.5 12l-6.7 1.8L12 20.5l-1.8-6.7L3.5 12l6.7-1.8Z" />
    </svg>
  );
}
