import { Reveal } from "../reveal";

const repo = "https://github.com/mobinshamlan/Gthrz/blob/main";
const migration = `${repo}/supabase/migrations/20261201120000_enforce_event_privacy.sql`;
const tests = `${repo}/supabase/tests/event_privacy_rls.test.sql`;
const planner = `${repo}/supabase/functions/smart-planner/index.ts`;

/** The pieces of the app and what each one does, drawn as a stack of boxes. */
const services = [
  { name: "Auth", detail: "Sign-in with a phone number and a one-time SMS code." },
  { name: "Postgres + row-level security", detail: "Who can read which event, request and guest is decided here." },
  { name: "Realtime", detail: "The event page updates live when requests, guests or the bring list change." },
  { name: "Edge function: smart-planner", detail: "Sends the host’s sentence to OpenAI (gpt-5-mini) and returns suggestions." },
  { name: "Edge function: send-event-notification", detail: "Push alerts for join requests, approvals, declines and cancellations." },
];

const checks = [
  "A guest can’t read the exact address before the reveal time, and can after it.",
  "The host can always read it.",
  "The address column can’t be selected from the events table at all.",
  "Strangers and signed-out users can’t read private events.",
  "Looking an event up by invite code leaves the address out.",
  "Hiding names and photos hides other guests’ requests.",
];

const gaps = [
  "The guest limit is checked in the app, not yet in the database.",
  "Smart Planner has no rate limit yet.",
  "The database locks the street address and map pin. The place name is hidden by the app.",
  "It hasn’t been released to the app stores.",
];

function Ext({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="gzp-ext" target="_blank" rel="noreferrer">
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="vb-sr"> (opens in a new tab)</span>
    </a>
  );
}

export function GthrzBuilt() {
  return (
    <section id="built" className="gzp-section gzp-built" aria-labelledby="built-title">
      <Reveal>
        <p className="gzp-kicker">How it&rsquo;s built</p>
        <h2 id="built-title" className="gzp-h2">
          The address rule lives in the database, not just the screen.
        </h2>
        <p className="gzp-intro">
          Hiding the address in the app isn&rsquo;t enough if the app can still download it. So the events table never
          hands out the address. One database function does, and only to the host, or to an allowed guest after the
          reveal time.
        </p>
      </Reveal>

      <div className="gzp-built-grid">
        <Reveal className="gzp-arch-wrap">
          <figure className="gzp-arch">
            <figcaption className="vb-sr">How the app is put together</figcaption>
            <div className="gzp-arch-app">
              <strong>Phone app</strong>
              <span>React Native · Expo · TypeScript</span>
            </div>
            <span className="gzp-arch-link" aria-hidden="true" />
            <div className="gzp-arch-backend">
              <strong>Supabase</strong>
              <ul>
                {services.map((service) => (
                  <li key={service.name}>
                    <b>{service.name}</b>
                    <span>{service.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </figure>
        </Reveal>

        <Reveal delay={0.06} className="gzp-rule">
          <h3 className="gzp-h3">The rule, in SQL</h3>
          <pre className="gzp-code" tabIndex={0} aria-label="Excerpt from the privacy migration">
            <code>
              <span className="gzp-code-c">-- The address never travels with the event.</span>
              {"\n"}REVOKE SELECT ON public.events FROM anon, authenticated;
              {"\n"}GRANT SELECT (id, title, date_time, …) <span className="gzp-code-c">-- no address, no lat/lng</span>
              {"\n\n"}
              <span className="gzp-code-c">-- Only this function returns it.</span>
              {"\n"}get_event_exact_location(event_id):
              {"\n"}  host                                  <span className="gzp-code-c">→ always</span>
              {"\n"}  going guest  <span className="gzp-code-k">AND</span> now() ≥ start − reveal <span className="gzp-code-c">→ address</span>
              {"\n"}  everyone else                         <span className="gzp-code-c">→ null</span>
            </code>
          </pre>
          <p className="gzp-rule-note">
            Simplified from <Ext href={migration}>the privacy migration</Ext>. The &ldquo;All viewers&rdquo; setting adds
            a third case for public events.
          </p>

          <h3 className="gzp-h3">Checked by nine database tests</h3>
          <ul className="gzp-checks">
            {checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
          <p className="gzp-rule-note">
            <Ext href={tests}>The test file</Ext> runs on pgTAP. The planner&rsquo;s prompt and output shape are in{" "}
            <Ext href={planner}>its edge function</Ext>.
          </p>
        </Reveal>
      </div>

      <Reveal className="gzp-gaps">
        <h3 className="gzp-h3">Not done yet</h3>
        <ul>
          {gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
