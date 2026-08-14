// analytics.js
// Lightweight event logging. For the MVP this just console-logs and buffers
// events in memory. Swap `dispatch()` for your real analytics sink (GA4,
// Segment, PostHog, Plausible, etc.) — see the INTEGRATION POINT below.

export const EVENTS = {
  TOOL_START: "tool_start",
  QUESTION_COMPLETE: "question_complete",
  EMAIL_SUBMIT: "email_submit",
  RESULT_VIEW: "result_view",
  CTA_CLICK: "cta_click",
};

const buffer = [];

function dispatch(event) {
  // eslint-disable-next-line no-console
  console.log(`[analytics] ${event.name}`, event.props);

  // ── INTEGRATION POINT ────────────────────────────────────────────────
  // Forward to your analytics provider here, e.g.:
  //   window.gtag?.("event", event.name, event.props);
  //   window.posthog?.capture(event.name, event.props);
  //   window.plausible?.(event.name, { props: event.props });
  // ─────────────────────────────────────────────────────────────────────
}

/**
 * Track a named event with optional properties.
 * @param {string} name  one of EVENTS
 * @param {object} [props]
 */
export function track(name, props = {}) {
  // Date.now() is fine at runtime in the browser; guarded for SSR/build.
  const ts = typeof Date !== "undefined" ? new Date().toISOString() : null;
  const event = { name, props, ts };
  buffer.push(event);
  dispatch(event);
  return event;
}

/** Return a copy of all events logged this session (handy for debugging). */
export function getEventLog() {
  return [...buffer];
}
