// useAssessment.js
// Central state machine for the tool. Owns the current step/page, the 12
// answers, the computed result, and the gate status. Fires analytics events,
// persists in-progress state to sessionStorage (resumable within the same tab;
// cleared when the browser/tab closes), and only stores the completed lead when
// the action-steps gate is unlocked.
//
// Flow: LANDING → QUESTIONS (5 per page) → RESULT (score shown immediately;
// action steps gated behind the email form).

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  QUESTION_PAGES,
  TOTAL_PAGES,
  TOTAL_QUESTIONS,
} from "../data/questions.js";
import { computeResult } from "../logic/scoring.js";
import { track, EVENTS } from "../lib/analytics.js";
import { saveLead } from "../lib/leadStore.js";
import { loadSession, saveSession, clearSession } from "../lib/sessionStore.js";

export const STEPS = {
  LANDING: "landing",
  QUESTIONS: "questions",
  RESULT: "result",
};

const FRESH_STATE = {
  step: STEPS.LANDING,
  pageIndex: 0,
  answers: {}, // questionId -> optionId
  result: null, // computed once we reach RESULT
  contact: null, // set when the action-steps gate is unlocked
  gateUnlocked: false, // true once the email form is submitted
};

function initialState() {
  const restored = loadSession();
  return restored ? { ...FRESH_STATE, ...restored } : { ...FRESH_STATE };
}

export function useAssessment() {
  const [state, setState] = useState(initialState);
  const { step, pageIndex, answers, result, contact, gateUnlocked } = state;

  // Persist in-progress state on every change (except a pristine landing, so
  // that "no saved state" genuinely means fresh).
  useEffect(() => {
    if (step === STEPS.LANDING && Object.keys(answers).length === 0) return;
    saveSession(state);
  }, [state]);

  const totalPages = TOTAL_PAGES;
  const pageQuestions = QUESTION_PAGES[pageIndex] ?? [];
  const pageStartNumber = useMemo(
    () => QUESTION_PAGES.slice(0, pageIndex).reduce((n, p) => n + p.length, 0),
    [pageIndex]
  );

  // Every question on the current page must be answered before advancing.
  const canProceed = pageQuestions.every((q) => Boolean(answers[q.id]));

  // Bar fills by answered questions (smooth); label uses page position.
  const progress =
    step === STEPS.RESULT
      ? 100
      : Math.round(
          (Object.keys(answers).length / TOTAL_QUESTIONS) * 100
        );

  const start = useCallback(() => {
    track(EVENTS.TOOL_START, { totalQuestions: TOTAL_QUESTIONS });
    setState((s) => ({ ...s, step: STEPS.QUESTIONS, pageIndex: 0 }));
  }, []);

  // Side effects (track/saveLead) live outside the setState updaters below —
  // React 18 Strict Mode intentionally invokes updater functions twice in
  // development to catch impure updates, so a side effect placed inside one
  // fires twice (this is exactly how a duplicate row landed in the Google
  // Sheet from unlockActionSteps before this was fixed).
  const selectAnswer = useCallback(
    (questionId, optionId) => {
      const isNew = !answers[questionId];
      if (isNew) {
        track(EVENTS.QUESTION_COMPLETE, { questionId, answer: optionId });
      }
      setState((s) => ({
        ...s,
        answers: { ...s.answers, [questionId]: optionId },
      }));
    },
    [answers]
  );

  const goNext = useCallback(() => {
    const qs = QUESTION_PAGES[pageIndex] ?? [];
    if (!qs.every((q) => Boolean(answers[q.id]))) return; // guard

    // Last page → compute result and reveal the (partly gated) report.
    if (pageIndex >= TOTAL_PAGES - 1) {
      const computed = computeResult(answers);
      track(EVENTS.RESULT_VIEW, {
        overall: computed.overall,
        bottleneck: computed.bottleneckKey,
      });
      setState((s) => ({ ...s, step: STEPS.RESULT, result: computed }));
      return;
    }
    setState((s) => ({ ...s, pageIndex: s.pageIndex + 1 }));
  }, [pageIndex, answers]);

  const goBack = useCallback(() => {
    setState((s) => {
      if (s.step === STEPS.QUESTIONS && s.pageIndex > 0) {
        return { ...s, pageIndex: s.pageIndex - 1 };
      }
      if (s.step === STEPS.QUESTIONS) {
        return { ...s, step: STEPS.LANDING };
      }
      return s;
    });
  }, []);

  // Unlock the action steps: compute-safe (result already exists), persist the
  // completed lead, and flip the gate.
  const unlockActionSteps = useCallback(
    (contactInfo) => {
      const computed = result ?? computeResult(answers);

      track(EVENTS.EMAIL_SUBMIT, {
        mrrRange: contactInfo.mrrRange,
        overall: computed.overall,
        bottleneck: computed.bottleneckKey,
      });

      // Final lead record (separate from the in-progress session state).
      saveLead({ contact: contactInfo, answers, result: computed });

      setState((s) => ({
        ...s,
        result: computed,
        contact: contactInfo,
        gateUnlocked: true,
      }));
    },
    [answers, result]
  );

  const startOver = useCallback(() => {
    clearSession();
    setState({ ...FRESH_STATE });
  }, []);

  return {
    // state
    step,
    pageIndex,
    totalPages,
    pageQuestions,
    pageStartNumber,
    pageLabel: `Page ${pageIndex + 1} of ${totalPages}`,
    answers,
    canProceed,
    progress,
    contact,
    result,
    gateUnlocked,
    totalQuestions: TOTAL_QUESTIONS,
    // actions
    start,
    selectAnswer,
    goNext,
    goBack,
    unlockActionSteps,
    startOver,
  };
}
