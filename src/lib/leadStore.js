// leadStore.js
// Persists completed leads. localStorage is a local backup; each lead is also
// sent (see syncLeadToBackend below) to a Google Sheet via an Apps Script Web
// App and to the SEO Dashboard's Form Submissions.
//
// A "lead" record:
//   - contact:  { fullName, email, companyWebsite, mrrRange }
//   - answers:  { q1: optionId, ... } (the raw 12 answers)
//   - result:   the computed scoring result (overall, categoryScores, bottleneck)
//   - meta:     { createdAt }

import { getReferrer, getSourceName, getUtmParams } from "./source.js";

const STORAGE_KEY = "sgpf.leads.v1";

// Apps Script Web App deployment that appends a row to the lead-tracking
// Google Sheet. Its doPost() expects the payload shape built in
// syncLeadToBackend() below; the sheet's columns are, in order:
// Submit Date | Source Name | Full Name | Email | Company Website |
// MRR Range | Bottleneck Category | Action Steps | Overall Score |
// Score Label | Recommended Focus
const SHEET_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbyxVGvtNdY8eByB_KOCqF7_tnI8KdqoSZZ36t78nLhGo4Vy5lKoOuGlyuhhlUevPU4/exec";

// SEO Dashboard endpoint that adds the lead to Form Submissions as
// "SaaS Growth Priority Finder". Public by design (no secret): the dashboard
// only accepts requests from this tool's origin, listed in its
// PRIORITY_FINDER_ORIGINS env var.
const DASHBOARD_WEBHOOK_URL =
  "https://seo.rightleftagency.com/api/leads/priority-finder";

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(leads) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // Storage may be unavailable (private mode / iframe restrictions).
    // The in-session result still renders; we just skip persistence.
  }
}

/**
 * Save a completed lead. Returns the stored record (with id + createdAt).
 * @param {{ contact: object, answers: object, result: object }} lead
 */
export function saveLead({ contact, answers, result }) {
  const record = {
    id: `lead_${Math.random().toString(36).slice(2)}${Date.now()}`,
    contact,
    answers,
    result,
    createdAt: new Date().toISOString(),
  };

  const leads = readAll();
  leads.push(record);
  writeAll(leads);

  // Fire-and-forget sync to the Google Sheet.
  syncLeadToBackend(record);

  return record;
}

/** Return every stored lead (for a future export / debug view). */
export function getLeads() {
  return readAll();
}

/** A UUID for the dashboard's submission_id, made once per submitted lead. */
function newSubmissionId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  // Older browsers: an RFC 4122 v4 UUID from getRandomValues.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * POST a JSON body as text/plain without reading the response. text/plain
 * keeps it a "simple" cross-origin request, so the browser sends it with no
 * CORS preflight; the receiver parses the raw body as JSON. Never throws.
 */
async function postBeacon(url, body) {
  try {
    const json = JSON.stringify(body);
    if (navigator.sendBeacon?.(url, new Blob([json], { type: "text/plain" }))) {
      return;
    }
    await fetch(url, { method: "POST", mode: "no-cors", keepalive: true, body: json });
  } catch {
    // The network request may fail — the in-session result still renders.
  }
}

/**
 * Send the lead to the Google Sheet (Apps Script Web App) and to the SEO
 * Dashboard's Form Submissions. Fire-and-forget: never throws, never blocks
 * the result screen on a failed sync.
 * @param {object} record  the stored lead record
 */
export async function syncLeadToBackend(record) {
  const sourceName = getSourceName();
  const lead = {
    fullName: record.contact?.fullName ?? "",
    email: record.contact?.email ?? "",
    companyWebsite: record.contact?.companyWebsite ?? "",
    mrrRange: record.contact?.mrrRange ?? "",
    bottleneck: record.result?.bottleneck?.name ?? "",
    actionSteps: (record.result?.bottleneck?.actionSteps ?? []).join("; "),
    overall: record.result?.overall ?? "",
    // The same two strings the result screen renders: the caption under the
    // score (overallMeaning) and the "Recommended next growth focus"
    // paragraph (the bottleneck category's message).
    scoreLabel: record.result?.overallMeaning ?? "",
    recommendedFocus: record.result?.bottleneck?.message ?? "",
  };

  const jobs = [];

  // Google Sheet: doPost() reads the raw body; it sends no CORS headers.
  if (SHEET_WEBHOOK_URL) {
    jobs.push(postBeacon(SHEET_WEBHOOK_URL, { sourceName, ...lead }));
  }

  // SEO Dashboard › Form Submissions. The endpoint takes no secret: it only
  // accepts this tool's own origin (PRIORITY_FINDER_ORIGINS on the dashboard)
  // and fixes the form name server-side. Field names are the dashboard's
  // allow-list; any other field is dropped there. With no "How did you find
  // us?" answer, the dashboard sets the lead's Source from the UTM fields,
  // then from Referrer (google.com → Organic Search, chatgpt.com → AI Search).
  if (DASHBOARD_WEBHOOK_URL) {
    const utm = getUtmParams();
    // The page the quiz was submitted on, when it is known as a full URL.
    const landingPage = /^https?:\/\//.test(sourceName) ? sourceName : "";
    jobs.push(
      postBeacon(DASHBOARD_WEBHOOK_URL, {
        submission_id: newSubmissionId(),
        // Must be a full http(s) URL to fill "Sent from"; anything else is ignored.
        source: sourceName || undefined,
        submitted_at: record.createdAt,
        fields: {
          "Full Name": lead.fullName,
          Email: lead.email,
          "Company Website": lead.companyWebsite,
          "MRR Range": lead.mrrRange,
          "Overall Score": String(lead.overall),
          "Score Label": lead.scoreLabel,
          "Bottleneck Category": lead.bottleneck,
          "Recommended Focus": lead.recommendedFocus,
          "Action Steps": lead.actionSteps,
          // Traffic source, under the names the dashboard's allow-list uses.
          Referrer: getReferrer(),
          "Landing Page": landingPage,
          "UTM Source": utm.utm_source,
          "UTM Medium": utm.utm_medium,
          "UTM Campaign": utm.utm_campaign,
          "UTM Term": utm.utm_term,
          "UTM Content": utm.utm_content,
        },
      })
    );
  }

  await Promise.all(jobs);
}
