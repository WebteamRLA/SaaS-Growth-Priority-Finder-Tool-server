// Button.jsx
// Two variants matching the design export: primary (orange fill) and secondary
// (outline). Orange = #F46300, hover #D95800, with the soft orange shadow.

const base =
  "inline-flex items-center justify-center font-sans font-bold rounded-xl transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed";

const variants = {
  primary:
    "bg-accent text-white px-4 py-3.5 text-base shadow-[0_6px_16px_rgba(244,99,0,0.26)] hover:bg-accent-hover disabled:opacity-45 disabled:shadow-none sm:px-7",
  secondary:
    "bg-white text-navy border border-line-strong px-6 py-3 text-base font-semibold hover:bg-hero hover:border-line-hover",
};

export default function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
