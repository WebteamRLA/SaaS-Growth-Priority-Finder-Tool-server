// ResultScreen.jsx
// The report. Shown immediately after the assessment — the score and main
// bottleneck name require NO email. The score + bottleneck sit side-by-side
// on a 2-column grid to keep the report compact so the lead-capture form
// lands above the fold.
//
// Everything past that is gated: until the visitor submits the signup form
// (LockedActionSteps), the "Recommended next growth focus" copy is blurred
// and the "3–5 Practical Action Steps" are blurred behind the form. Once
// unlocked, both render in full along with the "Book a Growth Strategy Call"
// CTA.

import { useEffect, useRef, useState } from "react";
import Button from "../components/buttons/Button.jsx";
import LockedActionSteps from "../components/LockedActionSteps.jsx";
import { track, EVENTS } from "../lib/analytics.js";

// Where the primary CTA sends the user.
const BOOKING_URL = "https://rightleftagency.com/saas-growth-accelerator/";

// How long to ignore clicks on the just-revealed content after unlocking.
// The unlock click lands where the submit button was; once the form is
// replaced by the action steps + CTA, a button can end up under the same
// cursor position, letting that same physical click "ghost-click" straight
// through onto it (e.g. immediately opening the booking link). Briefly
// disabling pointer events on the revealed block absorbs that stray click.
const UNLOCK_CLICK_GUARD_MS = 400;

export default function ResultScreen({
  result,
  gateUnlocked,
  onUnlock,
  onStartOver,
}) {
  const { overall, overallMeaning, bottleneck } = result;

  const scoreTone =
    overall <= 40 ? "text-danger" : overall <= 70 ? "text-accent" : "text-brand";

  const topRef = useRef(null);

  // Same scroll-to-top treatment as QuestionScreen's page transitions: land
  // at the top of the report the moment it appears (arriving from the last
  // question), and again right after unlocking — otherwise the visitor stays
  // scrolled down at the submit button's old position, right where the CTA
  // ends up landing (see the click guard below).
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const [justUnlocked, setJustUnlocked] = useState(false);
  const wasUnlocked = useRef(gateUnlocked);
  useEffect(() => {
    if (gateUnlocked && !wasUnlocked.current) {
      setJustUnlocked(true);
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      const t = setTimeout(() => setJustUnlocked(false), UNLOCK_CLICK_GUARD_MS);
      wasUnlocked.current = true;
      return () => clearTimeout(t);
    }
    wasUnlocked.current = gateUnlocked;
  }, [gateUnlocked]);

  function handleBook() {
    track(EVENTS.CTA_CLICK, { cta: "book_call", overall });
    if (BOOKING_URL && BOOKING_URL !== "#book-a-call") {
      window.open(BOOKING_URL, "_blank", "noopener");
    }
  }

  return (
    <div ref={topRef} className="px-6 py-9 sm:px-12 sm:py-11">
      {/* Header */}
      <div className="text-center">
        <span className="inline-block rounded-full border border-[#D6E4F5] bg-hero px-3.5 py-1.5 text-xs font-bold tracking-[0.06em] text-brand">
          YOUR GROWTH PRIORITY REPORT
        </span>
      </div>

      {/* Score + bottleneck, side by side to keep the report compact */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Overall score */}
        <div className="rounded-2xl border border-line bg-hero px-6 py-6 text-center">
          <div className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">
            Overall SaaS Growth Priority Score
          </div>
          <div className={`mt-2 text-5xl font-extrabold tabular-nums ${scoreTone}`}>
            {overall}
            <span className="text-xl font-bold text-muted">/100</span>
          </div>
          <p className="mx-auto mt-2 max-w-md text-sm font-semibold text-ink">
            {overallMeaning}
          </p>
        </div>

        {/* Bottleneck + recommended focus */}
        <div className="rounded-2xl border-2 border-accent/30 bg-accent-soft/50 px-6 py-6">
          <div className="text-xs font-bold tracking-[0.1em] text-accent">
            MAIN GROWTH BOTTLENECK
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-navy">
            {bottleneck.name}
          </h3>
          <div className="mt-4 text-xs font-bold tracking-[0.1em] text-brand">
            RECOMMENDED NEXT GROWTH FOCUS
          </div>
          <p
            className={[
              "mt-1.5 text-[15px] leading-relaxed text-ink",
              gateUnlocked
                ? ""
                : "select-none blur-[5px]",
            ].join(" ")}
          >
            {bottleneck.message}
          </p>
        </div>
      </div>

      {/* Action steps — gated until the signup form is submitted */}
      <div className={justUnlocked ? "pointer-events-none" : ""}>
        {gateUnlocked ? (
          <>
            <div className="mt-8">
              <h3 className="mb-4 text-lg font-extrabold text-navy">
                Your 3–5 Practical Action Steps
              </h3>
              <ol className="space-y-3">
                {bottleneck.actionSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand">
                      {i + 1}
                    </span>
                    <span className="text-[15px] leading-snug text-navy">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* CTA */}
            <div className="mt-8 rounded-2xl bg-navy px-6 py-8 text-center">
              <h3 className="text-xl font-extrabold text-white">
                Want help executing this?
              </h3>
              <p className="mx-auto mt-2 max-w-md text-[15px] text-[#B9C2E4]">
                Get a free strategy call and we'll map your next 90 days of growth.
              </p>
              <div className="mt-5">
                <Button onClick={handleBook} className="text-base sm:text-lg">
                  Book a Growth Strategy Call
                </Button>
              </div>
            </div>
          </>
        ) : (
          <LockedActionSteps steps={bottleneck.actionSteps} onUnlock={onUnlock} />
        )}

        <div className="mt-6 text-center">
          {gateUnlocked ? (
            // Clears the saved session (same as "start over") so a reload of
            // an already-completed report doesn't just resume the stale one —
            // relabeled since this visitor has already converted, not restarting.
            <Button variant="secondary" onClick={onStartOver}>
              Submit a New Response
            </Button>
          ) : (
            <button
              type="button"
              onClick={onStartOver}
              className="cursor-pointer text-sm font-semibold text-muted hover:text-navy"
            >
              ↻ Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
