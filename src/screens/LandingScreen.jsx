// LandingScreen.jsx
// Intro step, reduced to just the "Start Free Assessment" CTA so it can be
// embedded directly into a host page (e.g. a WordPress landing page) that
// already carries its own headline/copy/background. No card, no extra text.

import Button from "../components/buttons/Button.jsx";

export default function LandingScreen({ onStart }) {
  return (
    <div className="flex justify-center">
      <Button onClick={onStart} className="text-lg">
        Start Free Assessment →
      </Button>
    </div>
  );
}
