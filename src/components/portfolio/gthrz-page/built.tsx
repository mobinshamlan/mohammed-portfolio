import { Reveal } from "../reveal";

const repo = "https://github.com/mobinshamlan/Gthrz/blob/main";
const migration = `${repo}/supabase/migrations/20261201120000_enforce_event_privacy.sql`;
const tests = `${repo}/supabase/tests/event_privacy_rls.test.sql`;
const planner = `${repo}/supabase/functions/smart-planner/index.ts`;

/** The pieces of the app and what each one does, drawn as a stack of boxes. */
const services = [
  { name: "Auth", detail: "Phone number + SMS code" },
  { name: "Postgres + row-level security", detail: "Decides who can read what" },
  { name: "Realtime", detail: "Live event page" },
  { name: "smart-planner", detail: "Sentence → OpenAI → suggestions" },
  { name: "send-event-notification", detail: "Push alerts" },
];

const checks = [
  "Guests can’t see the address before the reveal time",
  "Host always sees it",
  "Address column can’t be selected",
  "Strangers can’t read private events",
  "Invite-code lookup leaves the address out",
  "Hidden names hide other guests",
];

const gaps = [
  "Guest limit: checked in the app, not the database",
  "Smart Planner: no rate limit yet",
  "Place name: hidden by the app only (address and pin are locked in the database)",
  "Not in the app stores",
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
          The database guards the address.
        </h2>
        <p className="gzp-intro">
          The app can&rsquo;t download what it isn&rsquo;t allowed to show. One function hands out the address, and
          only to the right people at the right time.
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
              {"\n"}  host                                   <span className="gzp-code-c">→ always</span>
              {"\n"}  going guest <span className="gzp-code-k">AND</span> on_time               <span className="gzp-code-c">→ address</span>
              {"\n"}  &quot;All viewers&quot; public event <span className="gzp-code-k">AND</span> on_time <span className="gzp-code-c">→ address</span>
              {"\n"}  everyone else                          <span className="gzp-code-c">→ null</span>
              {"\n\n"}
              <span className="gzp-code-c">-- on_time: &quot;Visible now&quot;, or now() ≥ start − reveal hours</span>
            </code>
          </pre>
          <p className="gzp-rule-note">
            Simplified from <Ext href={migration}>the migration</Ext>.
          </p>

          <h3 className="gzp-h3">9 database tests</h3>
          <ul className="gzp-checks">
            {checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
          <p className="gzp-rule-note">
            <Ext href={tests}>Tests</Ext> · <Ext href={planner}>Planner function</Ext>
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
