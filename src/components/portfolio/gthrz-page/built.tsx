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

/** All nine checks in supabase/tests/event_privacy_rls.test.sql. */
const checks = [
  "Guests can’t see the address before the reveal time",
  "Going guests see it after the reveal time",
  "Host sees it before the reveal time",
  "Address column can’t be selected",
  "Guests with an RSVP can read their private event",
  "Strangers can’t read private events",
  "Signed-out visitors can’t either",
  "Invite-code lookup leaves the address out",
  "Hidden names and photos hide other guests",
];

/** Who gets the address back. Padded so the arrows form one column. */
const ruleRows = [
  { who: "host", result: "→ always" },
  { who: "going guest AND on_time", result: "→ address" },
  { who: "\"All viewers\" public event AND on_time", result: "→ address" },
  { who: "everyone else", result: "→ null" },
];
const ruleWidth = Math.max(...ruleRows.map((row) => row.who.length)) + 1;

const gaps = [
  "Guest limit: app-side only",
  "Smart Planner: no rate limit",
  "Place name: readable with the event; only the street address and pin are locked",
  "Not in app stores",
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

        <Reveal delay={0.03} className="gzp-gaps">
          <h3 className="gzp-h3">Not done yet</h3>
          <ul>
            {gaps.map((gap) => (
              <li key={gap}>{gap}</li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.06} className="gzp-rule">
          <h3 className="gzp-h3">The rule, in SQL</h3>
          <pre className="gzp-code" role="region" tabIndex={0} aria-label="Excerpt from the privacy migration">
            <code>
              <span className="gzp-code-c">-- The address never travels with the event.</span>
              {"\n"}REVOKE SELECT ON public.events FROM anon, authenticated;
              {"\n"}GRANT SELECT (id, title, date_time, …) <span className="gzp-code-c">-- no address, no lat/lng</span>
              {"\n\n"}
              <span className="gzp-code-c">-- Only this function returns it.</span>
              {"\n"}get_event_exact_location(event_id):
              {ruleRows.map(({ who, result }) => {
                const [before, after] = who.split(" AND ");
                return (
                  <span key={who}>
                    {"\n  "}
                    {after === undefined ? (
                      before
                    ) : (
                      <>
                        {before} <span className="gzp-code-k">AND</span> {after}
                      </>
                    )}
                    {" ".repeat(ruleWidth - who.length)}
                    <span className="gzp-code-c">{result}</span>
                  </span>
                );
              })}
              {"\n\n"}
              <span className="gzp-code-c">-- on_time: &quot;Visible now&quot;, or now() ≥ start − reveal hours</span>
            </code>
          </pre>
          <p className="gzp-rule-note">
            Simplified from <Ext href={migration}>the migration</Ext>.
          </p>

          <h3 className="gzp-h3">9 database tests</h3>
          <ul className="gzp-checks">
            {checks.slice(0, 3).map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
          <details className="gzp-checks-more">
            <summary>See all {checks.length}</summary>
            <ul className="gzp-checks">
              {checks.slice(3).map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
          </details>
          <p className="gzp-rule-note">
            <Ext href={tests}>Tests</Ext> · <Ext href={planner}>Planner function</Ext>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
