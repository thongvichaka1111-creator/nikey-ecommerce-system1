import "./globals.css";
import type { Metadata } from "next";
import { Archivo, Kantumruy_Pro } from "next/font/google";
import { cookies } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSessionUser } from "@/lib/auth";
import { t, resolveLocale, LOCALE_COOKIE } from "@/lib/i18n";

/* Design-system fonts: Archivo for English, Kantumruy Pro for Khmer.
   Loaded with next/font/google (built into Next.js — no extra package).
   The CSS variables are consumed by globals.css font stacks. */
const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

const kantumruyPro = Kantumruy_Pro({
  subsets: ["khmer", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-khmer",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nikey — Clothing & Footwear",
  description:
    "Dress sharp. Move fast. Clothing, sneakers, boots and accessories delivered across Cambodia. Pay cash on delivery, or by KHQR, ABA, ACLEDA or card — online payments are verified by our staff.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser().catch(() => null);
  // Signed-in users use their saved locale; guests use the nikey-locale cookie.
  const locale = resolveLocale(user?.locale, cookies().get(LOCALE_COOKIE)?.value);
  const s = t(locale);
  // Never pass the full user row to a client component: it includes passwordHash.
  const safeUser = user ? { id: user.id, name: user.name, photoUrl: user.photoUrl, role: user.role, locale: user.locale } : null;
  return (
    <html lang={locale === "KM" ? "km" : "en"} className={`${archivo.variable} ${kantumruyPro.variable}`}>
      <body>
        {/* Announcement bar: WELCOME10 = 10% off + free standard delivery over $75 */}
        <div className="bg-accent text-white text-center text-sm font-medium py-2 px-4">
          {s.announcement}
        </div>
        <Header user={safeUser} locale={locale} />
        <main className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-10">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
