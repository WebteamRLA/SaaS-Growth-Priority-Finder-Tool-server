// questions.js
// The 12 assessment questions, verbatim from spec/tool-plan.md.
// Each option `id` is the exact scoring key referenced by src/logic/scoring.js —
// do not rename these ids without updating the scoring table.

export const QUESTIONS = [
  {
    id: "q1",
    text: "What is your current SaaS stage?",
    options: [
      { id: "pre-launch", label: "Pre-launch" },
      { id: "no-revenue", label: "Launched but no consistent revenue" },
      { id: "mrr-1-10k", label: "$1k–$10k MRR" },
      { id: "mrr-10-50k", label: "$10k–$50k MRR" },
      { id: "mrr-50-250k", label: "$50k–$250k MRR" },
      { id: "mrr-250k-plus", label: "$250k+ MRR" },
    ],
  },
  {
    id: "q2",
    text: "What is your main growth goal right now?",
    options: [
      { id: "goal-traffic", label: "Get more website traffic" },
      { id: "goal-leads", label: "Get more qualified leads" },
      { id: "goal-demos", label: "Improve demo bookings" },
      { id: "goal-paid", label: "Improve paid ads performance" },
      { id: "goal-conversion", label: "Improve website conversion" },
      { id: "goal-positioning", label: "Improve positioning" },
      { id: "goal-retention", label: "Improve retention" },
      { id: "goal-system", label: "Build a repeatable growth system" },
    ],
  },
  {
    id: "q3",
    text: "What is your biggest growth challenge?",
    options: [
      { id: "challenge-traffic", label: "Not enough traffic" },
      { id: "challenge-convert", label: "Traffic is not converting" },
      { id: "challenge-quality", label: "Leads are not qualified" },
      { id: "challenge-cost", label: "Paid ads are too expensive" },
      { id: "challenge-seo", label: "SEO is not working" },
      { id: "challenge-messaging", label: "Messaging is unclear" },
      { id: "challenge-cycle", label: "Sales cycle is too long" },
      { id: "challenge-unknown", label: "We do not know what is working" },
    ],
  },
  {
    id: "q4",
    text: "How much monthly website traffic do you get?",
    options: [
      { id: "traffic-under-1k", label: "Under 1,000 visitors" },
      { id: "traffic-1-5k", label: "1,000–5,000 visitors" },
      { id: "traffic-5-20k", label: "5,000–20,000 visitors" },
      { id: "traffic-20k-plus", label: "20,000+ visitors" },
      { id: "traffic-unknown", label: "I do not know" },
    ],
  },
  {
    id: "q5",
    text: "What is your website visitor-to-lead conversion rate?",
    options: [
      { id: "conv-unknown", label: "I do not know" },
      { id: "conv-under-1", label: "Under 1%" },
      { id: "conv-1-3", label: "1–3%" },
      { id: "conv-3-5", label: "3–5%" },
      { id: "conv-5-plus", label: "5%+" },
    ],
  },
  {
    id: "q6",
    text: "Are you currently running paid ads?",
    options: [
      { id: "ads-no", label: "No" },
      { id: "ads-poor", label: "Yes, but results are poor" },
      { id: "ads-okay", label: "Yes, results are okay" },
      { id: "ads-working", label: "Yes, paid ads are working well" },
      { id: "ads-planned", label: "We plan to start soon" },
    ],
  },
  {
    id: "q7",
    text: "Are you actively investing in SEO?",
    options: [
      { id: "seo-no", label: "No" },
      { id: "seo-occasional", label: "We publish content occasionally" },
      { id: "seo-basic", label: "We have a basic SEO strategy" },
      { id: "seo-major", label: "SEO is a major growth channel" },
      { id: "seo-failed", label: "We tried SEO but did not get results" },
    ],
  },
  {
    id: "q8",
    text: "How clear is your positioning?",
    options: [
      { id: "pos-not-clear", label: "Not clear" },
      { id: "pos-somewhat", label: "Somewhat clear" },
      { id: "pos-needs-work", label: "Clear, but needs improvement" },
      { id: "pos-very-clear", label: "Very clear" },
      { id: "pos-not-sure", label: "Not sure" },
    ],
  },
  {
    id: "q9",
    text: "Do you know your CAC?",
    options: [
      { id: "cac-no", label: "No" },
      { id: "cac-roughly", label: "Roughly" },
      { id: "cac-not-by-channel", label: "Yes, but not by channel" },
      { id: "cac-by-channel", label: "Yes, clearly by channel" },
    ],
  },
  {
    id: "q10",
    text: "Do you know your LTV:CAC ratio?",
    options: [
      { id: "ltv-no", label: "No" },
      { id: "ltv-roughly", label: "Roughly" },
      { id: "ltv-not-confident", label: "Yes, but not confident" },
      { id: "ltv-clear", label: "Yes, clearly" },
    ],
  },
  {
    id: "q11",
    text: "What best describes your website/landing page?",
    options: [
      { id: "page-needs-improvement", label: "It needs a full improvement" },
      { id: "page-okay-low-convert", label: "It looks okay but does not convert well" },
      { id: "page-converts-somewhat", label: "It converts somewhat" },
      { id: "page-performs-well", label: "It performs well" },
      { id: "page-not-sure", label: "Not sure" },
    ],
  },
  {
    id: "q12",
    text: "How strong is your product messaging?",
    options: [
      { id: "msg-weak", label: "Weak" },
      { id: "msg-average", label: "Average" },
      { id: "msg-good", label: "Good" },
      { id: "msg-strong", label: "Strong" },
      { id: "msg-not-sure", label: "Not sure" },
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;

// Questions are shown 5 per page: page 1 = Q1–5, page 2 = Q6–10, page 3 = Q11–12.
export const PAGE_SIZE = 5;

export const QUESTION_PAGES = (() => {
  const pages = [];
  for (let i = 0; i < QUESTIONS.length; i += PAGE_SIZE) {
    pages.push(QUESTIONS.slice(i, i + PAGE_SIZE));
  }
  return pages;
})();

export const TOTAL_PAGES = QUESTION_PAGES.length;

// MRR ranges offered on the lead-capture step.
export const MRR_RANGES = [
  "Pre-revenue",
  "$1k–$10k",
  "$10k–$50k",
  "$50k–$250k",
  "$250k+",
];
