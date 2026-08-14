// ProgressBar.jsx
// The pill progress bar from the design: 8px track (#E3E9F7) with a blue
// (#556CCE) fill. Optional label row above it.

export default function ProgressBar({ value = 0, label, complete }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div>
      {(label || complete != null) && (
        <div className="mb-3 flex items-baseline justify-between">
          {label && (
            <span className="font-mono text-[11px] tracking-[0.12em] text-faint uppercase">
              {label}
            </span>
          )}
          {complete != null && (
            <span className="text-sm font-semibold text-muted">
              {complete}% complete
            </span>
          )}
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}
