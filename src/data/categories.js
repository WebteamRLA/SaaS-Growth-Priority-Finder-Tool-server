// categories.js
// The 6 growth categories: display names, result-type messages, and action
// steps — verbatim from spec/tool-plan.md ("Result Types").
//
// `order` also encodes the tie-break priority used when two categories share the
// lowest score. Per spec: Branding & Positioning > CRO > Product Marketing >
// SEO > Paid Ads > Growth Strategy (earlier = wins the tie).

export const CATEGORIES = [
  {
    key: "branding",
    name: "Branding & Positioning",
    shortName: "Branding & Positioning",
    message:
      "Your biggest growth blocker is positioning. Before scaling traffic, you need sharper messaging and stronger differentiation.",
    actionSteps: [
      "Clarify your ICP",
      "Rewrite homepage headline",
      "Define your unique value proposition",
      "Add proof and customer outcomes",
      "Create stronger product messaging",
    ],
  },
  {
    key: "cro",
    name: "CRO / Landing Pages",
    shortName: "CRO / Landing Pages",
    message:
      "You may not need more traffic first. You need to convert more of the traffic you already have.",
    actionSteps: [
      "Improve above-the-fold messaging",
      "Strengthen CTA clarity",
      "Add social proof",
      "Reduce page friction",
      "A/B test landing page sections",
    ],
  },
  {
    key: "productMarketing",
    name: "Product Marketing",
    shortName: "Product Marketing",
    message:
      "Your next growth priority is product marketing. You need to make the product easier to understand, evaluate, and buy.",
    actionSteps: [
      "Create use-case pages",
      "Improve feature-to-benefit messaging",
      "Build comparison pages",
      "Improve demo page copy",
      "Add buyer-focused proof",
    ],
  },
  {
    key: "seo",
    name: "SEO",
    shortName: "SEO",
    message:
      "Your best next growth move is SEO. You need a stronger organic acquisition foundation before depending heavily on paid channels.",
    actionSteps: [
      "Build bottom-of-funnel SaaS content",
      "Create comparison/use-case pages",
      "Optimize product/service pages",
      "Improve internal linking",
      "Track demo/signup conversions from organic traffic",
    ],
  },
  {
    key: "paidAds",
    name: "Paid Ads",
    shortName: "Paid Ads",
    message:
      "Your SaaS may be ready for paid acquisition, but paid ads should be tested with clear targeting, strong landing pages, and conversion tracking.",
    actionSteps: [
      "Start with high-intent campaigns",
      "Build dedicated landing pages",
      "Set up conversion tracking",
      "Test pain-point-based ad angles",
      "Measure CAC by channel",
    ],
  },
  {
    key: "growthStrategy",
    name: "Growth Strategy",
    shortName: "Growth Strategy",
    message:
      "Your next priority is building a clearer growth system. You need better tracking, prioritization, and channel-level decision-making.",
    actionSteps: [
      "Define core growth metrics",
      "Track CAC by channel",
      "Map the funnel from traffic to customer",
      "Identify the biggest drop-off point",
      "Build a 90-day growth roadmap",
    ],
  },
];

// Fast lookup by key.
export const CATEGORY_BY_KEY = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c])
);

// Tie-break order (index in CATEGORIES == priority).
export const TIEBREAK_ORDER = CATEGORIES.map((c) => c.key);

// Overall-score meaning bands (spec: "Overall Score").
export function overallMeaning(score) {
  if (score <= 40) return "Growth foundation needs work";
  if (score <= 70) return "Some growth systems exist, but key bottlenecks remain";
  return "Strong foundation, ready to scale";
}
