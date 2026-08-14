// iframeResize.js
// This app is embedded in WordPress via a fixed-height <iframe>. An iframe has
// no way to size itself to its own content, so instead we measure our content
// height and postMessage it to the parent page; a small script on the
// WordPress side (see README/ONBOARDING instructions given to the embedder)
// listens for that message and sets the iframe's height to match.
//
// No-ops entirely when not embedded in an iframe (e.g. `npm run dev`,
// `npm run preview`) — window.self === window.top in that case.

const MESSAGE_TYPE = "sgpf:resize";

function currentHeight() {
  // document.documentElement.scrollHeight is spec-defined to never report
  // less than the current viewport height (i.e. the iframe's *current*
  // height) — so once the iframe grows tall, that measurement can never
  // shrink back down again on its own. #root's actual rendered box size
  // isn't subject to that floor and shrinks correctly with its content.
  const root = document.getElementById("root");
  return Math.ceil(
    (root ?? document.body).getBoundingClientRect().height
  );
}

function postHeight() {
  try {
    window.parent.postMessage(
      { type: MESSAGE_TYPE, height: currentHeight() },
      "*"
    );
  } catch {
    // Cross-origin parent access is exactly the postMessage use case here —
    // this shouldn't throw, but never let a resize report break the app.
  }
}

/**
 * Start reporting content height to the parent window. Call once per
 * render pass that could change layout height (step/page/gate changes) —
 * safe to call repeatedly, each call tears down its own observers.
 * Returns a cleanup function (e.g. for a React useEffect).
 */
export function reportHeightToParent() {
  if (window.self === window.top) return () => {};

  postHeight();

  // Catches layout changes this component didn't explicitly trigger a
  // re-measure for: fonts finishing load, blur/reveal transitions,
  // window resize reflowing wrapped text, etc. Observes #root rather than
  // <html> — see the comment in currentHeight() for why <html>'s own box
  // can't be trusted to shrink.
  const target = document.getElementById("root") ?? document.body;
  const observer = new ResizeObserver(() => postHeight());
  observer.observe(target);

  window.addEventListener("resize", postHeight);

  return () => {
    observer.disconnect();
    window.removeEventListener("resize", postHeight);
  };
}
