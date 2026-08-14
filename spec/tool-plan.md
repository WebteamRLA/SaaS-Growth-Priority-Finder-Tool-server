# SaaS Growth Priority Finder — Build Spec

## Overview

**Tool Name:** SaaS Growth Priority Finder
**Core Promise:** Find your next best SaaS growth move in 3 minutes.
**Main CTA:** Get My Free SaaS Growth Priority Report

A free 3-minute diagnostic quiz that helps SaaS founders identify their next best growth priority across 6 categories: Paid Ads, SEO, Branding & Positioning, Product Marketing, CRO/Landing Pages, and Growth Strategy.

Goal: not just traffic — convert visitors into segmented newsletter leads and potential clients.

## Flow

1. **Landing/intro screen** — headline, subheadline, "Start Free Assessment" CTA.
2. **Assessment** — 12 questions, one per screen, progress bar, no email required yet.
3. **Teaser screen** — "Your report is ready" message. Collect: first name, work email, company website, MRR range, biggest challenge. CTA: "Unlock My Free Report."
4. **Result screen** — full report (see Report Output below).

## Questions & Answer Options

Each option below has an id in brackets used in the scoring table further down.

**Q1. What is your current SaaS stage?**
- [pre-launch] Pre-launch
- [no-revenue] Launched but no consistent revenue
- [mrr-1-10k] $1k–$10k MRR
- [mrr-10-50k] $10k–$50k MRR
- [mrr-50-250k] $50k–$250k MRR
- [mrr-250k-plus] $250k+ MRR

**Q2. What is your main growth goal right now?**
- [goal-traffic] Get more website traffic
- [goal-leads] Get more qualified leads
- [goal-demos] Improve demo bookings
- [goal-paid] Improve paid ads performance
- [goal-conversion] Improve website conversion
- [goal-positioning] Improve positioning
- [goal-retention] Improve retention
- [goal-system] Build a repeatable growth system

**Q3. What is your biggest growth challenge?**
- [challenge-traffic] Not enough traffic
- [challenge-convert] Traffic is not converting
- [challenge-quality] Leads are not qualified
- [challenge-cost] Paid ads are too expensive
- [challenge-seo] SEO is not working
- [challenge-messaging] Messaging is unclear
- [challenge-cycle] Sales cycle is too long
- [challenge-unknown] We do not know what is working

**Q4. How much monthly website traffic do you get?**
- [traffic-under-1k] Under 1,000 visitors
- [traffic-1-5k] 1,000–5,000 visitors
- [traffic-5-20k] 5,000–20,000 visitors
- [traffic-20k-plus] 20,000+ visitors
- [traffic-unknown] I do not know

**Q5. What is your website visitor-to-lead conversion rate?**
- [conv-unknown] I do not know
- [conv-under-1] Under 1%
- [conv-1-3] 1–3%
- [conv-3-5] 3–5%
- [conv-5-plus] 5%+

**Q6. Are you currently running paid ads?**
- [ads-no] No
- [ads-poor] Yes, but results are poor
- [ads-okay] Yes, results are okay
- [ads-working] Yes, paid ads are working well
- [ads-planned] We plan to start soon

**Q7. Are you actively investing in SEO?**
- [seo-no] No
- [seo-occasional] We publish content occasionally
- [seo-basic] We have a basic SEO strategy
- [seo-major] SEO is a major growth channel
- [seo-failed] We tried SEO but did not get results

**Q8. How clear is your positioning?**
- [pos-not-clear] Not clear
- [pos-somewhat] Somewhat clear
- [pos-needs-work] Clear, but needs improvement
- [pos-very-clear] Very clear
- [pos-not-sure] Not sure

**Q9. Do you know your CAC?**
- [cac-no] No
- [cac-roughly] Roughly
- [cac-not-by-channel] Yes, but not by channel
- [cac-by-channel] Yes, clearly by channel

**Q10. Do you know your LTV:CAC ratio?**
- [ltv-no] No
- [ltv-roughly] Roughly
- [ltv-not-confident] Yes, but not confident
- [ltv-clear] Yes, clearly

**Q11. What best describes your website/landing page?**
- [page-needs-improvement] It needs a full improvement
- [page-okay-low-convert] It looks okay but does not convert well
- [page-converts-somewhat] It converts somewhat
- [page-performs-well] It performs well
- [page-not-sure] Not sure

**Q12. How strong is your product messaging?**
- [msg-weak] Weak
- [msg-average] Average
- [msg-good] Good
- [msg-strong] Strong
- [msg-not-sure] Not sure

## Scoring Logic (explicit)

There are 6 categories, each scored 0–100 internally, then combined into one overall score out of 100 (simple average of the 6 category scores, rounded).

Each category starts at a **base score of 50**. Each relevant answer **adds or subtracts points** as listed below. Clamp every category score to the 0–100 range after all adjustments.

### Paid Ads Readiness
- ads-working: +25 | ads-okay: +10 | ads-poor: -15 | ads-planned: +5 | ads-no: 0
- cac-by-channel: +15 | cac-not-by-channel: +5 | cac-roughly: -5 | cac-no: -15
- page-performs-well: +15 | page-converts-somewhat: +5 | page-okay-low-convert: -10 | page-needs-improvement: -15
- goal-paid: +10
- challenge-cost: -10

### SEO Opportunity
- seo-major: +25 | seo-basic: +10 | seo-occasional: +5 | seo-failed: -5 | seo-no: -10
- traffic-under-1k: +10 | traffic-1-5k: +5 | traffic-20k-plus: -5
- ads-no: +10 | ads-planned: +5
- goal-traffic: +10
- challenge-traffic: +10
- challenge-seo: -10

### Branding & Positioning Strength
- pos-very-clear: +25 | pos-needs-work: +5 | pos-somewhat: -10 | pos-not-clear: -20 | pos-not-sure: -10
- msg-strong: +15 | msg-good: +5 | msg-average: -5 | msg-weak: -15
- challenge-messaging: -15
- goal-positioning: +10

### Product Marketing Clarity
- msg-strong: +15 | msg-good: +5 | msg-average: -5 | msg-weak: -15
- challenge-quality: -10
- challenge-cycle: -10
- goal-demos: +10
- conv-under-1: -5

### CRO / Landing Page Readiness
- page-performs-well: +25 | page-converts-somewhat: +5 | page-okay-low-convert: -15 | page-needs-improvement: -20 | page-not-sure: -5
- conv-5-plus: +20 | conv-3-5: +10 | conv-1-3: -5 | conv-under-1: -15 | conv-unknown: -10
- traffic-5-20k: +5 | traffic-20k-plus: +10 (traffic exists but check conversion)
- challenge-convert: -15
- goal-conversion: +10

### Growth Strategy Maturity
- cac-by-channel: +15 | cac-not-by-channel: +5 | cac-roughly: -5 | cac-no: -15
- ltv-clear: +15 | ltv-not-confident: +5 | ltv-roughly: -5 | ltv-no: -15
- challenge-unknown: -20
- goal-system: +10
- mrr-250k-plus: +10 | mrr-50-250k: +5

### Overall Score
`overall = round(average(all 6 category scores))`, clamped 0–100.

- 0–40: "Growth foundation needs work"
- 41–70: "Some growth systems exist, but key bottlenecks remain"
- 71–100: "Strong foundation, ready to scale"

## Determining the Recommended Focus (Result Type)

Compute the 6 category scores. The result type is whichever category has the **lowest score** (i.e., the biggest bottleneck — the tool recommends fixing the weakest link first). If there's a tie, use this priority order to break it: Branding & Positioning > CRO > Product Marketing > SEO > Paid Ads > Growth Strategy.

## Result Types (message + action steps per category)

**SEO**
> Your best next growth move is SEO. You need a stronger organic acquisition foundation before depending heavily on paid channels.
- Build bottom-of-funnel SaaS content
- Create comparison/use-case pages
- Optimize product/service pages
- Improve internal linking
- Track demo/signup conversions from organic traffic

**Paid Ads**
> Your SaaS may be ready for paid acquisition, but paid ads should be tested with clear targeting, strong landing pages, and conversion tracking.
- Start with high-intent campaigns
- Build dedicated landing pages
- Set up conversion tracking
- Test pain-point-based ad angles
- Measure CAC by channel

**Branding & Positioning**
> Your biggest growth blocker is positioning. Before scaling traffic, you need sharper messaging and stronger differentiation.
- Clarify your ICP
- Rewrite homepage headline
- Define your unique value proposition
- Add proof and customer outcomes
- Create stronger product messaging

**Product Marketing**
> Your next growth priority is product marketing. You need to make the product easier to understand, evaluate, and buy.
- Create use-case pages
- Improve feature-to-benefit messaging
- Build comparison pages
- Improve demo page copy
- Add buyer-focused proof

**CRO / Landing Pages**
> You may not need more traffic first. You need to convert more of the traffic you already have.
- Improve above-the-fold messaging
- Strengthen CTA clarity
- Add social proof
- Reduce page friction
- A/B test landing page sections

**Growth Strategy**
> Your next priority is building a clearer growth system. You need better tracking, prioritization, and channel-level decision-making.
- Define core growth metrics
- Track CAC by channel
- Map the funnel from traffic to customer
- Identify the biggest drop-off point
- Build a 90-day growth roadmap

## Report Output (shown on result screen)

- Overall SaaS Growth Priority Score (out of 100) + meaning label
- Main Growth Bottleneck (lowest-scoring category name)
- Recommended Next Growth Focus (result type message)
- Category Score Breakdown (bar chart or list of all 6 scores)
- 3–5 Practical Action Steps (from the matched result type)
- Newsletter signup confirmation
- CTA: "Book a Growth Strategy Call"

## MVP Scope

**Build:**
- Multi-step assessment (12 questions, progress bar, one question per screen)
- Scoring engine per the logic above
- Email-gate step before showing full result
- Result page with score, bottleneck, category breakdown, action steps
- Lead capture: store name, email, website, MRR range, biggest challenge + full answers + computed result, locally in state (backend/storage integration to be added later)
- Mobile responsive, clean SaaS-agency styling (white background, dark text, one accent color)

**Do NOT build:**
- User accounts / login
- Payment system
- Admin dashboard
- Complex database
- Advanced AI-generated reports

## Suggested Tech Stack

- React + Vite
- Tailwind CSS
- Local component state (no backend yet)