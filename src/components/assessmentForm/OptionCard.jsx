// OptionCard.jsx
// A single selectable answer, styled per the design export: white card, 12px
// radius, radio dot on the left. Selected state = 2px blue border, blue tint
// fill (#F4F7FF), filled dot, and a soft shadow.

export default function OptionCard({ label, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={[
        "group flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all duration-150",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30",
        selected
          ? "border-2 border-brand bg-brand-tint px-[15px] py-[13px] shadow-[0_2px_10px_rgba(85,108,206,0.14)]"
          : "border border-line-strong bg-white hover:border-line-hover hover:bg-[#FAFBFF]",
      ].join(" ")}
    >
      <span
        className={[
          "flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 transition-colors",
          selected ? "border-brand" : "border-[#C7D0E8]",
        ].join(" ")}
      >
        <span
          className={[
            "h-2.5 w-2.5 rounded-full bg-brand transition-transform",
            selected ? "scale-100" : "scale-0",
          ].join(" ")}
        />
      </span>
      <span
        className={[
          "text-[15px] leading-tight text-navy",
          selected ? "font-semibold" : "font-medium",
        ].join(" ")}
      >
        {label}
      </span>
    </button>
  );
}
