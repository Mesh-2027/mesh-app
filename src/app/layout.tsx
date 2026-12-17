import type { Metadata, Viewport } from "next";
import { Anton, Bricolage_Grotesque, Inter, Montserrat, Plus_Jakarta_Sans, Roboto, Roboto_Slab } from "next/font/google";
import { cookies } from "next/headers";
import Link from "next/link";
import "./globals.css";
import { getT } from "@/lib/i18n";
import { currentUser, isAdminEmail } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { BottomNav } from "@/components/BottomNav";

const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"], weight: ["400", "500", "700"] });
const robotoSlab = Roboto_Slab({ variable: "--font-roboto-slab", subsets: ["latin"], weight: ["400", "700", "800"] });
// Design preview fonts (see /theme and [data-theme] in globals.css).
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400", preload: false });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["500", "700", "800", "900"], style: ["normal", "italic"], preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["400", "600", "800"], preload: false });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["500", "700", "800"], preload: false });
const PREVIEW_FONTS = [anton, inter, montserrat, bricolage, jakarta].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "The Munich Circuit – the healthy pub crawl",
  description: "Collect stamps at Munich's best studios and run clubs and unlock vouchers from brands you love.",
};

export const viewport: Viewport = { themeColor: "#a3243b", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang, t } = await getT();
  const user = await currentUser();
  const theme = (await cookies()).get("mc_theme")?.value;
  const preview = theme && ["club", "night", "pop"].includes(theme) ? theme : undefined;
  const pal = (await cookies()).get("mc_palette")?.value;
  const palette = pal && ["lime", "coral", "violet", "blue", "zero"].includes(pal) ? pal : undefined;
  return (
    <html lang={lang} data-theme={preview} data-palette={palette} className={`${roboto.variable} ${robotoSlab.variable} ${preview ? PREVIEW_FONTS : ""} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link href={user ? "/me" : "/"} aria-label="The Munich Circuit">
              <Logo />
            </Link>
            <nav className="flex items-center gap-3 text-sm">
              {user && isAdminEmail(user.email) && (
                <Link href="/admin" className="font-medium text-burgundy">
                  {t.nav.admin}
                </Link>
              )}
              {user ? (
                <form action="/auth/logout" method="post">
                  <button className="text-neutral-600 hover:text-ink">{t.nav.logout}</button>
                </form>
              ) : (
                <Link href="/login" className="font-medium">
                  {t.nav.login}
                </Link>
              )}
              <a
                href={`/lang?l=${lang === "de" ? "en" : "de"}`}
                className="rounded-md border border-neutral-300 px-2 py-0.5 text-xs font-bold uppercase"
              >
                {lang === "de" ? "EN" : "DE"}
              </a>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24">{children}</main>
        {/* Compact footer with a fixed height. The middle stays empty because the round button sits there,
            so it never covers Impressum or Datenschutz. */}
        <footer className="box-content h-16 bg-ink pb-[env(safe-area-inset-bottom)] text-xs text-neutral-300">
          <div className="mx-auto grid h-full max-w-3xl grid-cols-[1fr_110px_1fr] items-center px-4">
            <span className="flex gap-4 justify-self-start">
              <Link href="/impressum" className="py-2">{t.footer.impressum}</Link>
              <Link href="/kontakt" className="py-2">{t.footer.contact}</Link>
            </span>
            <span aria-hidden />
            <Link href="/datenschutz" className="justify-self-end py-2">{t.footer.privacy}</Link>
          </div>
        </footer>
        <BottomNav loggedIn={!!user} labels={t.nav} />
      </body>
    </html>
  );
}
