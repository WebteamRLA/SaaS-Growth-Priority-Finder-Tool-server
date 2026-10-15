// leadStore.js
// Persists completed leads. localStorage is a local backup; the primary
// record is a row appended to a Google Sheet via an Apps Script Web App (see
// syncLeadToBackend below) — free, no third-party account or payment needed.
//
// A "lead" record:
//   - contact:  { fullName, email, companyWebsite, mrrRange }
//   - answers:  { q1: optionId, ... } (the raw 12 answers)
//   - result:   the computed scoring result (overall, categoryScores, bottleneck)
//   - meta:     { createdAt }

import { getSourceName } from "./source.js";

const STORAGE_KEY = "sgpf.leads.v1";

// Apps Script Web App deployment that appends a row to the lead-tracking
// Google Sheet. Its doPost() expects the payload shape built in
// syncLeadToBackend() below; the sheet's columns are, in order:
// Submit Date | Source Name | Full Name | Email | Company Website |
// MRR Range | Bottleneck Category | Action Steps | Overall Score |
// Score Label | Recommended Focus
const SHEET_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbyxVGvtNdY8eByB_KOCqF7_tnI8KdqoSZZ36t78nLhGo4Vy5lKoOuGlyuhhlUevPU4/exec";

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

/**
 * Send the lead to the Google Sheet via the Apps Script Web App. Fire-and-
 * forget: never throws, never blocks the result screen on a failed sync.
 * @param {object} record  the stored lead record
 */
export async function syncLeadToBackend(record) {
  if (!SHEET_WEBHOOK_URL) return;

  const payload = {
    sourceName: getSourceName(),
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

  try {
    // The Apps Script Web App doesn't send CORS headers, so the response
    // can't be read from the browser — sendBeacon fires the POST without
    // needing to. It ignores Content-Type; doPost() reads the raw body.
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        SHEET_WEBHOOK_URL,
        new Blob([JSON.stringify(payload)], { type: "text/plain" })
      );
    } else {
      await fetch(SHEET_WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(payload),
      });
    }
  } catch {
    // Storage may be unavailable or the network request may fail — the
    // in-session result still renders either way.
  }
}
