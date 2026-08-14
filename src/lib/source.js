// source.js
// Identifies the page the tool is actually embedded on, for the lead record's
// "Source Name" — the WordPress page a visitor converted from, not this
// tool's own hosted URL.
//
// If embedded via iframe, this app's own window.location is the iframe's src
// (the tool's hosting URL), not the host page — the host page URL is only
// available via document.referrer (set by the browser when the iframe loads).
// If embedded as a directly-mounted <div> (no iframe), there's no such
// cross-origin barrier and window.location.href already is the host page.

export function getSourceName() {
  try {
    if (window.self !== window.top) {
      return document.referrer || "";
    }
  } catch {
    // Accessing window.top can throw for a cross-origin sandboxed iframe.
    return document.referrer || "";
  }
  return window.location.href;
}
