import Link from "next/link";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { currentUser } from "@/lib/auth";
import { safeNext } from "@/lib/url";
import { SignupForm } from "@/components/SignupForm";

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  if (await currentUser()) redirect(next);
  const { t } = await getT();
  const fromCheckin = next.startsWith("/c/");
  return (
    <div className="mx-auto max-w-md">
      <p className="kicker">The Munich Circuit</p>
      <h1 className="mt-1 text-2xl font-extrabold">{t.auth.signupTitle}</h1>
      {fromCheckin && <p className="mt-3 rounded-lg bg-sky-light p-3 text-sm">{t.checkin.loginFirst}</p>}
      <p className="mt-2 mb-5 text-neutral-600">{t.auth.signupLead}</p>
      <SignupForm t={t.auth} next={next} />
      <p className="mt-5 text-center text-sm">
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="underline">{t.home.haveAccount}</Link>
      </p>
    </div>
  );
}
