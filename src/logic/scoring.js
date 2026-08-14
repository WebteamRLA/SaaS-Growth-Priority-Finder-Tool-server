// scoring.js
// Scoring engine — implements the point tables in spec/tool-plan.md exactly.
//
// Model: each of the 6 categories starts at a base of 50. Every selected answer
// that appears in a category's table adds/subtracts its listed points. Final
// category scores are clamped to 0–100. Overall = round(avg of the 6), clamped.
//
// The maps below are keyed by option id (see src/data/questions.js). An option
// id absent from a category's map contributes nothing to that category.

import {
  CATEGORIES,
  CATEGORY_BY_KEY,
  TIEBREAK_ORDER,
  overallMeaning,
} from "../data/categories.js";

const BASE_SCORE = 50;

// --- Point tables (verbatim from spec) -------------------------------------

const POINTS = {
  paidAds: {
    "ads-working": 25,
    "ads-okay": 10,
    "ads-poor": -15,
    "ads-planned": 5,
    "ads-no": 0,
    "cac-by-channel": 15,
    "cac-not-by-channel": 5,
    "cac-roughly": -5,
    "cac-no": -15,
    "page-performs-well": 15,
    "page-converts-somewhat": 5,
    "page-okay-low-convert": -10,
    "page-needs-improvement": -15,
    "goal-paid": 10,
    "challenge-cost": -10,
  },
  seo: {
    "seo-major": 25,
    "seo-basic": 10,
    "seo-occasional": 5,
    "seo-failed": -5,
    "seo-no": -10,
    "traffic-under-1k": 10,
    "traffic-1-5k": 5,
    "traffic-20k-plus": -5,
    "ads-no": 10,
    "ads-planned": 5,
    "goal-traffic": 10,
    "challenge-traffic": 10,
    "challenge-seo": -10,
  },
  branding: {
    "pos-very-clear": 25,
    "pos-needs-work": 5,
    "pos-somewhat": -10,
    "pos-not-clear": -20,
    "pos-not-sure": -10,
    "msg-strong": 15,
    "msg-good": 5,
    "msg-average": -5,
    "msg-weak": -15,
    "challenge-messaging": -15,
    "goal-positioning": 10,
  },
  productMarketing: {
    "msg-strong": 15,
    "msg-good": 5,
    "msg-average": -5,
    "msg-weak": -15,
    "challenge-quality": -10,
    "challenge-cycle": -10,
    "goal-demos": 10,
    "conv-under-1": -5,
  },
  cro: {
    "page-performs-well": 25,
    "page-converts-somewhat": 5,
    "page-okay-low-convert": -15,
    "page-needs-improvement": -20,
    "page-not-sure": -5,
    "conv-5-plus": 20,
    "conv-3-5": 10,
    "conv-1-3": -5,
    "conv-under-1": -15,
    "conv-unknown": -10,
    "traffic-5-20k": 5,
    "traffic-20k-plus": 10,
    "challenge-convert": -15,
    "goal-conversion": 10,
  },
  growthStrategy: {
    "cac-by-channel": 15,
    "cac-not-by-channel": 5,
    "cac-roughly": -5,
    "cac-no": -15,
    "ltv-clear": 15,
    "ltv-not-confident": 5,
    "ltv-roughly": -5,
    "ltv-no": -15,
    "challenge-unknown": -20,
    "goal-system": 10,
    "mrr-250k-plus": 10,
    "mrr-50-250k": 5,
  },
};

const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/**
 * Compute the full result from a map of answers.
 * @param {Record<string, string>} answers - questionId -> selected optionId
 * @returns {{
 *   categoryScores: Record<string, number>,
 *   overall: number,
 *   overallMeaning: string,
 *   bottleneckKey: string,
 *   breakdown: Array<{ key, name, score }>
 * }}
 */
export function computeResult(answers) {
  const selectedOptionIds = Object.values(answers).filter(Boolean);

  // Score each category from base + matching answer points, then clamp.
  const categoryScores = {};
  for (const category of CATEGORIES) {
    const table = POINTS[category.key];
    let score = BASE_SCORE;
    for (const optionId of selectedOptionIds) {
      if (Object.prototype.hasOwnProperty.call(table, optionId)) {
        score += table[optionId];
      }
    }
    categoryScores[category.key] = clamp(score);
  }

  // Overall = round(average of the 6 category scores), clamped.
  const values = CATEGORIES.map((c) => categoryScores[c.key]);
  const overall = clamp(
    Math.round(values.reduce((a, b) => a + b, 0) / values.length)
  );

  // Bottleneck = lowest-scoring category. Ties break by TIEBREAK_ORDER
  // (iterate in priority order, keep strictly-lower to let earlier win).
  let bottleneckKey = TIEBREAK_ORDER[0];
  let lowest = Infinity;
  for (const key of TIEBREAK_ORDER) {
    if (categoryScores[key] < lowest) {
      lowest = categoryScores[key];
      bottleneckKey = key;
    }
  }

  // Ordered breakdown for the report (spec order: as listed in CATEGORIES).
  const breakdown = CATEGORIES.map((c) => ({
    key: c.key,
    name: c.name,
    score: categoryScores[c.key],
  }));

  return {
    categoryScores,
    overall,
    overallMeaning: overallMeaning(overall),
    bottleneckKey,
    bottleneck: CATEGORY_BY_KEY[bottleneckKey],
    breakdown,
  };
}
