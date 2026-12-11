import { cookies } from "next/headers";
import { getT } from "@/lib/i18n";

export default async function CheckEmail() {
  const { t } = await getT();
  const devLink = (await cookies()).get("mc_devlink")?.value;
  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky text-3xl">✉️</div>
      <h1 className="text-2xl font-extrabold">{t.auth.checkTitle}</h1>
      <p className="mt-3 text-neutral-600">{t.auth.checkLead}</p>
      {devLink && (
        <div className="mt-6 rounded-xl border border-dashed border-burgundy p-4 text-left text-sm">
          <p className="mb-2">{t.auth.devLink}</p>
          <a href={devLink} className="break-all font-medium text-burgundy underline">{devLink}</a>
        </div>
      )}
    </div>
  );
}
