"use client";

import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/lib/use-hydrated";
import { Reveal } from "../reveal";

/*
 * Seet on the home page: the influencer's ads number on WhatsApp beside the
 * calendar in their Seet dashboard (navy and gold). A brand asks for Tuesday,
 * Seet answers with the price, holds the day and sends the deposit link. The
 * link opens a simulated payment; only after it is paid does Tuesday turn from
 * "held" to "booked". The AI never says "confirmed" on its own.
 * Without JavaScript it shows the hold.
 */

const WEEK = [
  { day: "Sun", taken: "Reel" },
  { day: "Mon" },
  { day: "Tue", slot: true },
  { day: "Wed" },
  { day: "Thu" },
] as const;

function Ticks({ read }: { read?: boolean }) {
  return (
    <svg viewBox="0 0 20 12" className="pf-seet-ticks" data-read={read ? "true" : undefined} aria-hidden="true" focusable="false">
      <path d="m1 6.5 3.5 3.5L11 3M7.5 10 9 11.5 18 2.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function SeetProof() {
  const hydrated = useHydrated();
  const [stage, setStage] = useState<"chat" | "checkout" | "paid">("chat");
  const paid = stage === "paid";
  const checkout = stage === "checkout";
  const phone = useRef<HTMLDivElement>(null);
  const pay = useRef<HTMLButtonElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const chat = useRef<HTMLOListElement>(null);
  const deposit = useRef<HTMLButtonElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const returningFromCheckout = useRef(false);

  useEffect(() => {
    const messages = chat.current;
    // Like any chat, it opens on the latest message: the deposit link, or the payment.
    if (messages && !checkout) messages.scrollTop = messages.scrollHeight;
    if (checkout) {
      // The sheet rises from the chat's foot: keep the whole chat in view.
      phone.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
      pay.current?.focus({ preventScroll: true });
    }
    if (paid) reset.current?.focus({ preventScroll: true });
    if (stage === "chat" && returningFromCheckout.current) {
      returningFromCheckout.current = false;
      deposit.current?.focus({ preventScroll: true });
    }
  }, [checkout, paid, stage]);

  // Where Tuesday's bar sits above the chat, bring it into view once paid.
  useEffect(() => {
    if (!paid || !window.matchMedia("(max-width: 599px), (min-width: 900px) and (max-width: 1199px)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    day.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
  }, [paid]);

  function closeCheckout() {
    returningFromCheckout.current = true;
    setStage("chat");
  }

  return (
    <Reveal className="pf-seet">
      <figure className="pf-seet-stage" data-paid={paid ? "true" : undefined}>
        {/* The brand's WhatsApp chat with the influencer's ads number. */}
        <div ref={phone} className="pf-seet-wa" data-ui="">
          <div className="pf-seet-wa-head">
            <span className="pf-seet-wa-back" aria-hidden="true">
              ‹
            </span>
            <span className="pf-seet-brand" aria-hidden="true">
              م
            </span>
            <p className="pf-seet-who">
              <strong>Mathaq restaurant</strong>
              <span>Sample chat</span>
            </p>
            <span className="pf-seet-wa-icons" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4 7h11v10H4zM15 10l5-3v10l-5-3" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="M5 3.5h3.2l1.6 4.3-2.1 1.4a11 11 0 0 0 7.1 7.1l1.4-2.1 4.3 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5Z" />
              </svg>
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.2" />
                <circle cx="12" cy="12" r="1.2" />
                <circle cx="12" cy="19" r="1.2" />
              </svg>
            </span>
          </div>

          <ol ref={chat} className="pf-seet-chat" role="list" aria-label="Sample ad booking chat" tabIndex={checkout ? -1 : 0} inert={checkout}>
            <li className="pf-seet-stamp" aria-hidden="true">
              Today
            </li>
            <li className="pf-seet-msg" data-from="brand">
              <span lang="ar" dir="rtl">
                نبي سناب ستوري الثلاثاء، كم السعر؟
              </span>
              <small>How much for a Snapchat Story on Tuesday?</small>
              <time>9:14</time>
            </li>
            <li className="pf-seet-msg" data-from="seet">
              <em className="pf-seet-auto">Seet · auto-reply</em>
              <span lang="ar" dir="rtl">
                سناب ستوري ٤٬٥٠٠ ر.س، والثلاثاء فاضي. حجزته لكم مؤقتًا ويتأكد بعد العربون ٢٬٢٥٠ ر.س.
              </span>
              <small>A Snapchat Story is SAR 4,500 and Tuesday is free. I&rsquo;ve held it for you; it&rsquo;s confirmed once the SAR 2,250 deposit is paid.</small>
              {hydrated && !paid ? (
                <button ref={deposit} type="button" className="pf-seet-linkcard" onClick={() => setStage("checkout")}>
                  <b>Open deposit link · SAR 2,250</b>
                </button>
              ) : (
                <span className="pf-seet-linkcard"><b>Deposit link · SAR 2,250</b></span>
              )}
              <time>
                9:14 <Ticks read />
              </time>
            </li>
            {paid ? (
              <>
                <li className="pf-seet-msg" data-from="pay" key="pay">
                  <CheckIcon />
                  <span>Deposit received · SAR 2,250</span>
                </li>
                <li className="pf-seet-msg" data-from="seet" key="done">
                  <em className="pf-seet-auto">Seet · auto-reply</em>
                  <span lang="ar" dir="rtl">
                    وصل العربون، وتأكد حجز الثلاثاء. بنرسل لكم التفاصيل.
                  </span>
                  <small>Deposit received. Tuesday is booked; the details are on their way.</small>
                  <time>
                    9:21 <Ticks />
                  </time>
                </li>
                <li className="pf-seet-replay" key="replay">
                  <button
                    ref={reset}
                    type="button"
                    onClick={() => {
                      setStage("chat");
                      chat.current?.focus({ preventScroll: true });
                    }}
                  >
                    Reset sample
                  </button>
                </li>
              </>
            ) : null}
          </ol>

          {/* WhatsApp's own composer: a picture of it, not a field to type in. */}
          <div className="pf-seet-wa-foot" aria-hidden="true">
            <span className="pf-seet-wa-field">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M8.5 14a4 4 0 0 0 7 0M9.5 9.5h.01M14.5 9.5h.01" />
              </svg>
              <span>Message</span>
              <svg viewBox="0 0 24 24">
                <path d="m15.5 7.5-6.8 6.8a1.8 1.8 0 0 0 2.6 2.6l7.3-7.3a3.4 3.4 0 0 0-4.8-4.8l-7.4 7.4a5 5 0 0 0 7.1 7.1l6-6" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
            </span>
            <span className="pf-seet-wa-mic">
              <svg viewBox="0 0 24 24">
                <rect x="9" y="3.5" width="6" height="11" rx="3" />
                <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" />
              </svg>
            </span>
          </div>

          {/* The deposit link opens Seet's checkout as a sheet over the chat. */}
          {checkout ? (
            <div className="pf-seet-sheet-layer">
              <div className="pf-seet-scrim" aria-hidden="true" onClick={closeCheckout} />
              <div
                className="pf-seet-sheet"
                role="dialog"
                aria-labelledby="seet-sheet-title"
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeCheckout();
                }}
              >
                <span className="pf-seet-grabber" aria-hidden="true" />
                <p className="pf-seet-sheet-head">
                  <strong id="seet-sheet-title">Seet checkout</strong>
                  <span>Demo payment only</span>
                </p>
                <p className="pf-seet-amount">
                  <span>Deposit</span>
                  <strong>SAR 2,250</strong>
                  <small>Tuesday · Snapchat Story · Mathaq restaurant</small>
                </p>
                <button ref={pay} type="button" className="pf-seet-pay" onClick={() => setStage("paid")}>
                  Simulate paying SAR 2,250
                </button>
                <button type="button" className="pf-seet-pay" data-secondary="" onClick={closeCheckout}>
                  Back to chat
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* The influencer's calendar in Seet: the week, and Tuesday on it. */}
        <figcaption className="pf-seet-cal" data-ui="">
          <p className="pf-seet-cal-head">
            <strong>Calendar</strong>
            <span>Sample week</span>
          </p>
          <ol className="pf-seet-week" aria-label="Sample week">
            {WEEK.map((d) => (
              <li key={d.day} data-slot={"slot" in d ? "true" : undefined} data-taken={"taken" in d ? "true" : undefined}>
                <b>{d.day}</b>
                {"slot" in d ? <i>{paid ? "Booked" : "Held"}</i> : "taken" in d ? <i>{d.taken}</i> : <span className="pf-seet-free">Free</span>}
              </li>
            ))}
          </ol>
          <div ref={day} className="pf-seet-day" role="status" aria-atomic="true">
            <span className="pf-seet-pill" key={paid ? "booked" : "held"}>
              {paid ? <CheckIcon /> : null}
              {paid ? "Booked" : "Held for deposit"}
            </span>
            <strong>Tuesday · Snapchat Story</strong>
            <span className="pf-seet-day-who">Mathaq restaurant · SAR 4,500</span>
            <span className="pf-seet-day-money">
              {paid ? "SAR 2,250 paid · SAR 2,250 due after the story" : "SAR 2,250 deposit due within 24 hours"}
            </span>
          </div>
        </figcaption>
      </figure>
    </Reveal>
  );
}
