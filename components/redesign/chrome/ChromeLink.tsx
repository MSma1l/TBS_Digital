"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, type ComponentPropsWithoutRef } from "react";
import { LOCALE_PREFIX, splitLocalePath, type Locale } from "@/lib/i18n/locales";

/**
 * Where the visitor is: the URL's language prefix (`/ru`, `/en`, or none for Romanian) and the
 * locale-independent rest of the path. With no router (an isolated unit test) it is Home in RO.
 */
export function useChromeLocation(): { urlLocale: Locale; rest: string; onHome: boolean } {
  const pathname = usePathname();
  const { locale, rest } = splitLocalePath(pathname ?? "/");
  return { urlLocale: locale, rest, onHome: rest === "/" };
}

/**
 * Resolve a chrome href against the current URL's language prefix.
 *
 *   "/#oferta"     → "#oferta" on Home (plain in-page anchor), "/ru#oferta" elsewhere under /ru
 *   "/portofoliu"  → "/ru/portofoliu" under /ru, "/portofoliu" in Romanian
 *   anything else  → unchanged (mailto:, tel:, https:, a bare "#id")
 */
export function useLocalizedHref(): (href: string) => string {
  const { urlLocale, onHome } = useChromeLocation();
  return useCallback(
    (href: string) => {
      const prefix = LOCALE_PREFIX[urlLocale];
      if (href.startsWith("/#")) {
        const hash = href.slice(1);
        if (onHome) return hash;
        return prefix ? `${prefix}${hash}` : `/${hash}`;
      }
      if (href === "/") return prefix || "/";
      if (href.startsWith("/")) return `${prefix}${href}`;
      return href;
    },
    [urlLocale, onHome],
  );
}

/**
 * A link in the redesign's chrome (header, mobile menu, footer). Section links (`/#id`) are
 * plain anchors on Home — the browser's own smooth scroll and `scroll-padding-top` — and a
 * client navigation to Home's section from every other page. Internal routes keep the URL's
 * language prefix, so a visitor on /ru stays on /ru.
 */
export function ChromeLink({ href, ...rest }: ComponentPropsWithoutRef<"a"> & { href: string }) {
  const resolve = useLocalizedHref();
  const to = resolve(href);
  if (to.startsWith("/")) return <Link href={to} {...rest} />;
  return <a href={to} {...rest} />;
}
