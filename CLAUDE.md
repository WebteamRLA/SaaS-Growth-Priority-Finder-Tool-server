# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```
npm run dev       # start Vite dev server
npm run build     # production build to dist/
npm run preview   # preview the production build locally
```

There is no test suite, linter, or type checker configured in this project.

## What this is

A single-page React app: a 12-question SaaS growth diagnostic quiz that scores the visitor across 6 growth categories, shows an overall score immediately, and gates the detailed action-step recommendations behind a lead-capture form (name/email/website/MRR/challenge). The quiz starts immediately on load — there is no landing/intro step. It's built to be embeddable in a WordPress page (iframe or single mount div) — see the flow comment at the top of `src/App.jsx`.

The full product spec — questions, exact scoring point tables, result copy, and MVP scope — lives in `spec/tool-plan.md`. Treat it as the source of truth: `src/data/questions.js`, `src/data/categories.js`, and `src/logic/scoring.js` are direct, verbatim implementations of that spec. If the two ever disagree, that's a bug to reconcile, not a reason to improvise.

`design-export/` contains a Claude Design handoff bundle (HTML/CSS/JS prototypes) that the current UI was implemented from. It's reference material for visual/layout decisions, not code to import directly.

## Architecture

**State machine (`src/hooks/useAssessment.js`)** is the single source of truth for the app. It owns the current step (`questions` → `result`; the quiz begins on `questions` immediately, no landing step), the current question page, all 12 answers, the computed result, and gate status, and exposes actions (`selectAnswer`, `goNext`, `goBack`, `unlockActionSteps`, `startOver`). `src/App.jsx` is a thin renderer that switches on `a.step` and passes props down — it has no logic of its own.

**Two distinct persistence layers, don't conflate them:**
- `src/lib/sessionStore.js` — transient in-progress state (step/page/answers/result) in `sessionStorage`, keyed with a 24h staleness guard. Lets a mid-quiz reload resume; closing the tab starts fresh. Wiped by `startOver`.
- `src/lib/leadStore.js` — finished leads (contact info + answers + computed result) in `localStorage`, written once when the email gate is unlocked (`unlockActionSteps`). This is the data meant for a downstream CRM/sheet. `syncLeadToBackend()` in this file is the explicitly marked integration seam for wiring up a real backend (Supabase/Sheets/webhook) — currently a no-op.

**Scoring (`src/logic/scoring.js` + `src/data/categories.js`):** each of the 6 categories (`paidAds`, `seo`, `branding`, `productMarketing`, `cro`, `growthStrategy`) starts at a base of 50; answers matching that category's point table in `POINTS` add/subtract points; scores clamp to 0–100. Overall score is the rounded average of the 6, clamped. The "bottleneck" (recommended focus) is the lowest-scoring category, tie-broken by category order in `CATEGORIES` (which encodes spec priority: Branding & Positioning > CRO > Product Marketing > SEO > Paid Ads > Growth Strategy). Question option `id`s in `src/data/questions.js` are the literal keys scoring looks up in `POINTS` — renaming an option id without updating scoring silently breaks that answer's contribution.

**Analytics (`src/lib/analytics.js`):** events are console-logged and buffered in memory only; the `dispatch()` function is the marked integration point for a real provider (GA4/PostHog/Plausible).

**Styling:** Tailwind v4 via `@tailwindcss/vite`, no config file — theme tokens (colors, fonts) are defined with `@theme` directly in `src/index.css`, lifted from the Claude Design export. Use those tokens (`bg-canvas`, `text-navy`, `text-ink`, `bg-brand`, `text-accent`, etc.) rather than introducing raw hex values.
