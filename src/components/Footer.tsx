import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";

export default function Footer({ locale = "EN" }: { locale?: Locale | string }) {
  const s = t((locale === "KM" ? "KM" : "EN") as Locale);
  /* Shop links use the same category names as the header / shop filters
     (values stay English so the shop filter still matches); labels switch. */
  const SHOP_LINKS = [
    { label: s.allProducts, href: "/shop" },
    { label: locale === "KM" ? "បុរស" : "Men", href: "/shop?category=Men" },
    { label: locale === "KM" ? "ស្ត្រី" : "Women", href: "/shop?category=Women" },
    { label: locale === "KM" ? "កុមារ" : "Kids", href: "/shop?category=Kids" },
    { label: locale === "KM" ? "ស្បែកជើងកីឡា" : "Sneakers", href: "/shop?category=Sneakers" },
    { label: locale === "KM" ? "ស្បែកជើងកវែង" : "Boots", href: "/shop?category=Boots" },
    { label: locale === "KM" ? "កាបូប" : "Bags & Backpacks", href: "/shop?category=Bags%20%26%20Backpacks" },
    { label: locale === "KM" ? "នាឡិកា" : "Watches", href: "/shop?category=Watches" },
  ];

  /* Help links point only at routes that exist in the app. Returns are
     requested from the customer's own orders page (there is no public
     /returns page); contact is by phone. */
  const HELP_LINKS = [
    { label: s.trackOrder, href: "/track-order" },
    { label: s.myOrders, href: "/account/orders" },
    { label: s.returnsRefunds, href: "/account/orders" },
    { label: s.myAccount, href: "/account/profile" },
  ];

  return (
    <footer className="bg-ink text-white mt-24">
      <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-10 py-14 grid gap-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="text-2xl font-black tracking-tight">
            NIKEY<span className="text-accent">.</span>
          </p>
          <p className="text-white/70 mt-2 leading-relaxed">{s.about}</p>
          <p className="text-white/70 mt-4 text-sm">{s.tagline}</p>
          <p className="mt-4">
            <span className="chip chip-accent">WELCOME10 — 10% off</span>
          </p>
        </div>

        <nav aria-label={s.shop}>
          <h3 className="font-bold mb-3">{s.shop}</h3>
          {SHOP_LINKS.map((l) => (
            <Link key={l.label} className="block py-1 text-white/70 hover:text-white transition" href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>

        <nav aria-label={s.help}>
          <h3 className="font-bold mb-3">{s.help}</h3>
          {HELP_LINKS.map((l) => (
            <Link key={l.label} className="block py-1 text-white/70 hover:text-white transition" href={l.href}>
              {l.label}
            </Link>
          ))}
          <a className="block py-1 text-white/70 hover:text-white transition" href="tel:+855962376398">
            {s.contactUs}
          </a>
        </nav>

        <div>
          <h3 className="font-bold mb-3">{s.payment}</h3>
          <p className="text-white/70 leading-relaxed">{s.paymentMethods}</p>
          <p className="text-white/70 mt-2 leading-relaxed">{s.paymentText}</p>
          <p className="text-white/70 mt-4">{s.freeDeliveryFooter}</p>
          <p className="text-white/70 mt-2">{s.locationLine}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1280px] px-4 md:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-white/50">
          <p>© {new Date().getFullYear()} Nikey. {s.rights}</p>
          <p>{s.footerTag}</p>
        </div>
      </div>
    </footer>
  );
}
