// App.jsx
// Top-level orchestrator. Renders the current step of the assessment. Kept
// self-contained so the whole app can be dropped into a WordPress page via
// iframe or a single <div> mount. When iframed, content height is reported to
// the parent page (see src/lib/iframeResize.js) so the host's iframe can be
// resized to fit — the WordPress-side listener is a separate, non-code step.
//
// Flow: LANDING → QUESTIONS (5 per page) → RESULT (score shown immediately;
// action steps gated behind the signup form). In-progress state is persisted to
// sessionStorage by useAssessment, so a reload resumes where the visitor left
// off, but closing the browser/tab starts a fresh assessment.

import { useEffect } from "react";
import Card from "./components/assessmentForm/Card.jsx";
import { useAssessment, STEPS } from "./hooks/useAssessment.js";
import LandingScreen from "./screens/LandingScreen.jsx";
import QuestionScreen from "./screens/QuestionScreen.jsx";
import ResultScreen from "./screens/ResultScreen.jsx";
import { reportHeightToParent } from "./lib/iframeResize.js";

// The landing step is embedded directly into the host page (no card/background
// chrome). The questions and result steps blend the same way — no surrounding
// page background/padding or footer — but the result step keeps its white
// Card around the report content.
export default function App() {
  const a = useAssessment();

  // Tell the parent WordPress page how tall we are so its iframe can match
  // (see src/lib/iframeResize.js). Re-measures on every step/page/answer
  // change and on content resize (fonts loading, viewport width changes).
  useEffect(() => {
    return reportHeightToParent();
  }, [a.step, a.pageIndex, a.gateUnlocked]);

  if (a.step === STEPS.LANDING) {
    return <LandingScreen onStart={a.start} />;
  }

  if (a.step === STEPS.QUESTIONS) {
    return (
      <div className="w-full font-sans text-navy">
        <QuestionScreen
          pageQuestions={a.pageQuestions}
          pageIndex={a.pageIndex}
          totalPages={a.totalPages}
          pageLabel={a.pageLabel}
          pageStartNumber={a.pageStartNumber}
          answers={a.answers}
          progress={a.progress}
          canProceed={a.canProceed}
          onSelect={a.selectAnswer}
          onNext={a.goNext}
          onBack={a.goBack}
          onStartOver={a.startOver}
        />
      </div>
    );
  }

  return (
    <div className="w-full font-sans text-navy">
      <Card className="overflow-hidden">
        <ResultScreen
          result={a.result}
          contact={a.contact}
          gateUnlocked={a.gateUnlocked}
          onUnlock={a.unlockActionSteps}
          onStartOver={a.startOver}
        />
      </Card>
    </div>
  );
}
