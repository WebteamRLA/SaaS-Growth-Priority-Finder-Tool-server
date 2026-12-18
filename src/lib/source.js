// source.js
// Where a lead came from: the page the tool is embedded on, the site the
// visitor arrived from (referrer) and the page's utm_* parameters.
//
// Embedded via iframe, this app's own window.location is the tool's hosting
// URL and its document.referrer is merely the host page. Only the host page
// knows its own URL, query string and referrer, so the WordPress embed script
// appends them to the iframe's src:
//
//   ?utm_source=…&utm_medium=…   the host page's utm_* parameters, as is
//   &sgpf_page=<host page URL>   the host page's location.href
//   &sgpf_ref=<host referrer>    the host page's document.referrer
//
// Without that script (an older embed) the host page falls back to
// document.referrer, and the referrer and UTMs are left empty rather than
// guessed. Opened directly (not framed), this window is the page itself.

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

/** Longest value kept: anything longer did not come from a real URL. */
const MAX_LENGTH = 2000;

function isFramed() {
  try {
    return window.self !== window.top;
  } catch {
    // Accessing window.top can throw for a cross-origin sandboxed iframe.
    return true;
  }
}

function params() {
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
}

function clean(value) {
  return typeof value === "string" ? value.trim().slice(0, MAX_LENGTH) : "";
}

/** The value if it is an absolute http(s) URL, otherwise "". */
function httpUrl(value) {
  const text = clean(value);
  if (!text) return "";
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

/** The page the visitor submitted from: the host page when framed. */
export function getSourceName() {
  if (!isFramed()) return window.location.href;
  return httpUrl(params().get("sgpf_page")) || document.referrer || "";
}

/** The site the visitor arrived from, or "" when unknown. */
export function getReferrer() {
  if (!isFramed()) return httpUrl(document.referrer);
  return httpUrl(params().get("sgpf_ref"));
}

/**
 * The utm_* parameters, by name. Framed, the embed script copies the host
 * page's onto the iframe's src; opened directly, they are this page's own.
 * Missing ones are "".
 */
export function getUtmParams() {
  const query = params();
  return Object.fromEntries(UTM_KEYS.map((key) => [key, clean(query.get(key))]));
}
