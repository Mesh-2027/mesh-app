"use client";
import { useActionState } from "react";
import { login, type FormState } from "@/app/actions/auth";

export function LoginForm({ t, next }: { t: { email: string; submitLogin: string }; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="email">{t.email}</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} required />
      </div>
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>{t.submitLogin}</button>
    </form>
  );
}
