import type { Metadata, Viewport } from "next";
import { Anton, Inter, Plus_Jakarta_Sans, Roboto, Roboto_Slab } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getT } from "@/lib/i18n";
import { partnerCopy } from "@/lib/partnerCopy";
import { currentUser, isAdminEmail } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { BottomNav } from "@/components/BottomNav";

const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin"], weight: ["400", "500", "700"] });
const robotoSlab = Roboto_Slab({ variable: "--font-roboto-slab", subsets: ["latin"], weight: ["400", "700", "800"] });
// Design preview fonts (see /theme and [data-theme] in globals.css).
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400", preload: false });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["500", "700", "800"] });
const THEME_FONTS = [anton, inter, jakarta].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  title: "The Munich Circuit – the healthy pub crawl",
  description: "Collect stamps at Munich's best studios and run clubs and unlock vouchers from brands you love.",
};

export const viewport: Viewport = { themeColor: "#4763ee", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang, t } = await getT();
  const user = await currentUser();
  return (
    <html lang={lang} data-theme="club" data-palette="zero" className={`${roboto.variable} ${robotoSlab.variable} ${THEME_FONTS} h-full antialiased`}>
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
                aria-label={lang === "de" ? "English" : "Deutsch"}
                title={lang === "de" ? "English" : "Deutsch"}
                className="flex items-center"
              >
                {lang === "de" ? <FlagGB /> : <FlagDE />}
              </a>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-24">{children}</main>
        {/* The round button sticks to the bottom of the screen while scrolling and stops right above
            the footer at the end of the page, so Impressum / Kontakt / Datenschutz stay tappable. */}
        <BottomNav loggedIn={!!user} labels={t.nav} />
        <footer className="bg-ink pb-[env(safe-area-inset-bottom)] text-xs text-neutral-300">
          <div className="mx-auto max-w-3xl px-4 py-6">
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <Link href="/partner/studios" className="py-2 text-base font-bold text-white">{partnerCopy(lang).footerStudios}</Link>
              <Link href="/partner/brands" className="py-2 text-base font-bold text-white">{partnerCopy(lang).footerBrands}</Link>
            </div>
            <div className="mt-4 flex flex-col items-start border-t border-white/15 pt-3">
              <Link href="/impressum" className="py-1.5">{t.footer.impressum}</Link>
              <Link href="/datenschutz" className="py-1.5">{t.footer.privacy}</Link>
              <Link href="/kontakt" className="py-1.5">{t.footer.contact}</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

// Inline SVG flags: emoji flags don't render on Windows.
function FlagDE() {
  return (
    <svg viewBox="0 0 5 3" className="h-4 w-[27px] overflow-hidden rounded-[3px] ring-1 ring-black/10" aria-hidden>
      <rect width="5" height="1" y="0" fill="#000" />
      <rect width="5" height="1" y="1" fill="#DD0000" />
      <rect width="5" height="1" y="2" fill="#FFCE00" />
    </svg>
  );
}

function FlagGB() {
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none" className="h-4 w-[27px] overflow-hidden rounded-[3px] ring-1 ring-black/10" aria-hidden>
      <clipPath id="gb-s"><path d="M0,0 v30 h60 v-30 z" /></clipPath>
      <clipPath id="gb-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <g clipPath="url(#gb-s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#gb-t)" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}
