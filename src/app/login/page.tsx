import Link from "next/link";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n";
import { currentUser } from "@/lib/auth";
import { safeNext } from "@/lib/url";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  if (await currentUser()) redirect(next);
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-extrabold">{t.auth.loginTitle}</h1>
      {sp.error === "invalid" && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{t.auth.invalidLink}</p>}
      <p className="mt-2 mb-5 text-neutral-600">{t.auth.loginLead}</p>
      <LoginForm t={t.auth} next={next} />
      <p className="mt-5 text-center text-sm">
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="underline">{t.auth.noAccount}</Link>
      </p>
    </div>
  );
}
