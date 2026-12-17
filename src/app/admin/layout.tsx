import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { usingLocalDb } from "@/lib/db";
import { mailConfigured } from "@/lib/mail";

export const metadata = { title: "Admin – The Munich Circuit", robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <div lang="en" className="admin">
      <nav className="sticky top-[63px] z-10 -mx-4 -mt-6 mb-6 flex gap-1 overflow-x-auto bg-ink px-4 py-2 text-sm text-white">
        {[
          ["/admin", "Dashboard"],
          ["/admin/studios", "Studios"],
          ["/admin/brands", "Brands"],
          ["/admin/challenges", "Challenges"],
          ["/admin/reviews", "Reviews"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="rounded-md px-3 py-1.5 hover:bg-white/10">{label}</Link>
        ))}
      </nav>
      {(usingLocalDb || !mailConfigured) && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          {usingLocalDb && "Local test database (no DATABASE_URL). "}
          {!mailConfigured && "Emails are not sent (no SMTP_USER / SMTP_PASS); they are printed to the server log."}
        </p>
      )}
      {children}
    </div>
  );
}
