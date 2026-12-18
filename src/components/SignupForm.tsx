"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signup, type FormState } from "@/app/actions/auth";

type T = {
  firstName: string; lastName: string; email: string; ageRange: string; gender: string; choose: string;
  genders: Record<string, string>; ages: Record<string, string>;
  consent: string; consentLink: string; consentEnd: string; submitSignup: string;
};

export function SignupForm({ t, next }: { t: T; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signup, {});
  const v = state.values || {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="first_name">{t.firstName}</label>
          <input className="input" id="first_name" name="first_name" autoComplete="given-name" defaultValue={v.first_name} required />
        </div>
        <div>
          <label className="label" htmlFor="last_name">{t.lastName}</label>
          <input className="input" id="last_name" name="last_name" autoComplete="family-name" defaultValue={v.last_name} required />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="email">{t.email}</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" defaultValue={v.email} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="age_range">{t.ageRange} <span className="font-normal text-neutral-500">(optional)</span></label>
          <select className="input" id="age_range" name="age_range" defaultValue={v.age_range || ""}>
            <option value="">{t.choose}</option>
            {Object.entries(t.ages).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="gender">{t.gender} <span className="font-normal text-neutral-500">(optional)</span></label>
          <select className="input" id="gender" name="gender" defaultValue={v.gender || ""}>
            <option value="">{t.choose}</option>
            {Object.entries(t.genders).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </div>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-1 h-5 w-5 accent-burgundy" required />
        <span>
          {t.consent} <Link href="/datenschutz" target="_blank" className="underline">{t.consentLink}</Link> {t.consentEnd}
        </span>
      </label>
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{t.submitSignup}</button>
    </form>
  );
}
