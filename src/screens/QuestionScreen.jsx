// QuestionScreen.jsx
// One PAGE of questions (5 per page; the last page has fewer). Styled with the
// design export's numbered-question header and radio-dot option cards. Options
// with more than 5 choices render 2-up on wider viewports.
//
// "Next" stays disabled until every question on the page is answered; "Back"
// returns to the previous page without losing answers.

import { useEffect, useRef } from "react";
import ProgressBar from "../components/assessmentForm/ProgressBar.jsx";
import OptionCard from "../components/assessmentForm/OptionCard.jsx";
import Button from "../components/buttons/Button.jsx";

export default function QuestionScreen({
  pageQuestions,
  pageIndex,
  totalPages,
  pageLabel,
  pageStartNumber,
  answers,
  progress,
  canProceed,
  onSelect,
  onNext,
  onBack,
  onStartOver,
}) {
  const isLastPage = pageIndex === totalPages - 1;
  const topRef = useRef(null);

  // "Next"/"Back" are clicked from the bottom of the page, so without this
  // the visitor lands on the new page's questions already scrolled past —
  // bring the page label/first question back into view on every page change.
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [pageIndex]);

  return (
    <div className="px-6 pb-9 sm:px-12 sm:pb-11">
      {/* Plain (non-sticky) anchor for the scroll-to-top effect above — a
          sticky element is always considered "in view" once stuck, so
          scrollIntoView on it is a no-op; this anchor gives it something
          real to scroll to. */}
      <div ref={topRef} />
      {/* Sticky so the page/progress indicator stays visible while scrolling
          through a long question page. Bleeds edge-to-edge (negative margin
          cancelling the outer padding) so its background fully covers
          whatever scrolls underneath it once stuck. */}
      <div className="sticky top-0 z-10 -mx-6 mb-4 border-b border-navy/10 bg-white px-6 pb-3 pt-4 shadow-[0_2px_8px_rgba(9,21,72,0.06)] sm:-mx-12 sm:px-12 sm:pt-5">
        <div className="mb-4 flex items-baseline justify-between">
          <div className="text-xs font-bold tracking-[0.1em] text-brand">
            {pageLabel.toUpperCase()}
          </div>
          <span className="text-sm font-semibold text-muted">
            {progress}% complete
          </span>
        </div>
        <ProgressBar value={progress} />
      </div>

      <div className="mt-8 space-y-8">
        {pageQuestions.map((question, i) => {
          const number = pageStartNumber + i + 1;
          const twoCol = question.options.length > 5;
          return (
            <div key={question.id}>
              <div className="mb-4 flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand">
                  {number}
                </span>
                <h2 className="text-lg font-bold leading-snug text-navy sm:text-xl">
                  {question.text}
                </h2>
              </div>
              <div
                role="radiogroup"
                aria-label={question.text}
                className={
                  twoCol
                    ? "grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                    : "grid grid-cols-1 gap-2.5"
                }
              >
                {question.options.map((opt) => (
                  <OptionCard
                    key={opt.id}
                    label={opt.label}
                    selected={answers[question.id] === opt.id}
                    onSelect={() => onSelect(question.id, opt.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-9 flex items-center justify-between gap-4">
        {pageIndex > 0 ? (
          <Button variant="secondary" onClick={onBack}>
            ← Back
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-col items-end gap-1.5">
          <Button onClick={onNext} disabled={!canProceed}>
            {isLastPage ? "See My Results →" : "Next →"}
          </Button>
          {!canProceed && (
            <span className="text-xs font-semibold text-danger">
              Answer all questions on this page to continue
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-4 text-center">
        <button
          type="button"
          onClick={onStartOver}
          className="cursor-pointer text-xs font-semibold text-muted hover:text-navy"
        >
          ↻ Start over
        </button>
      </div>
    </div>
  );
}
