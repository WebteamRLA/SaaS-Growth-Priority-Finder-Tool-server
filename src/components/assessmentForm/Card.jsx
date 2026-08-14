// Card.jsx
// The white surface used for every step: square corners, white background, no
// border/shadow so it sits flush on the host page.

export default function Card({ className = "", children }) {
  return <div className={["bg-white", className].join(" ")}>{children}</div>;
}
