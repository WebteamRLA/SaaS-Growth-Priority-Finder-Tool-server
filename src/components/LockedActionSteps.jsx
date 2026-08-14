// LockedActionSteps.jsx
// The gated portion of the result: the real action steps are rendered blurred
// behind a fade as a teaser, with the lead-capture form below. Submitting the
// form (full name, email, company website, MRR range) unlocks the steps in
// place — see ResultScreen for the unlocked render. The submitted contact
// info, plus the bottleneck category + action steps, get synced to a Google
// Sheet by leadStore.js (see syncLeadToBackend there).

import { useState } from "react";
import { Field, Input, Select } from "./assessmentForm/Input.jsx";
import Button from "./buttons/Button.jsx";
import { MRR_RANGES } from "../data/questions.js";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LockedActionSteps({ steps, onUnlock }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    companyWebsite: "",
    mrrRange: "",
  });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Please enter your full name.";
    if (!emailRe.test(form.email.trim()))
      next.email = "Please enter a valid email.";
    if (!form.mrrRange) next.mrrRange = "Please select your MRR range.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onUnlock({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      companyWebsite: form.companyWebsite.trim(),
      mrrRange: form.mrrRange,
    });
  }

  return (
    <div className="mt-8">
      <h3 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-navy">
        Your 3–5 Practical Action Steps
        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold tracking-wide text-brand">
          🔒 LOCKED
        </span>
      </h3>

      {/* Blurred teaser of the real steps — capped height so the form sits higher */}
      <div className="relative mb-6 h-28 overflow-hidden rounded-2xl border border-line">
        <ol
          aria-hidden="true"
          className="pointer-events-none select-none space-y-2 p-4 blur-[6px]"
        >
          {steps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand">
                {i + 1}
              </span>
              <span className="text-[15px] leading-snug text-navy">{step}</span>
            </li>
          ))}
        </ol>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 to-white" />
        <div className="absolute inset-x-0 bottom-3 text-center text-xs font-semibold text-muted">
          {steps.length} personalized steps ready to unlock
        </div>
      </div>

      {/* Lead-capture form */}
      <div className="rounded-2xl border-2 border-accent/30 bg-accent-soft/40 px-5 py-6 sm:px-8">
        <div className="text-center">
          <h4 className="text-xl font-extrabold text-navy">
            Unlock your action steps
          </h4>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] leading-relaxed text-ink">
            Tell us where to send them and get the full plan plus our SaaS growth
            newsletter.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-6 max-w-lg space-y-4"
          noValidate
        >
          <Field label="Full name" htmlFor="fullName" required>
            <Input
              id="fullName"
              name="fullName"
              autoComplete="name"
              placeholder="Jamie Rivera"
              value={form.fullName}
              onChange={set("fullName")}
            />
            {errors.fullName && <FieldError>{errors.fullName}</FieldError>}
          </Field>

          <Field label="Email" htmlFor="email" required>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={set("email")}
            />
            {errors.email && <FieldError>{errors.email}</FieldError>}
          </Field>

          <Field label="Company website" htmlFor="companyWebsite">
            <Input
              id="companyWebsite"
              name="companyWebsite"
              type="url"
              autoComplete="url"
              placeholder="https://yourcompany.com"
              value={form.companyWebsite}
              onChange={set("companyWebsite")}
            />
          </Field>

          <Field label="Monthly recurring revenue" htmlFor="mrrRange" required>
            <Select
              id="mrrRange"
              name="mrrRange"
              value={form.mrrRange}
              onChange={set("mrrRange")}
            >
              <option value="" disabled>
                Select a range…
              </option>
              {MRR_RANGES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
            {errors.mrrRange && <FieldError>{errors.mrrRange}</FieldError>}
          </Field>

          <div className="pt-1">
            <Button type="submit" className="w-full text-lg">
              Unlock My Action Steps
            </Button>
          </div>
          <p className="text-center text-xs text-muted">
            No spam. Unsubscribe anytime.
          </p>
        </form>
      </div>
    </div>
  );
}

function FieldError({ children }) {
  return (
    <p className="mt-1.5 text-xs font-semibold text-danger">⚠ {children}</p>
  );
}
