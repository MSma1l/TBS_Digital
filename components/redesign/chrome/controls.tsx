"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { LOCALES, LOCALE_LABELS, LOCALE_PREFIX, LOCALE_SHORT, splitLocalePath, type Locale } from "@/lib/i18n/locales";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { useSiteContent } from "@/lib/siteContent";
import { CHROME, NO_PRICE, SERVICE_PRICE_SOURCE } from "@/lib/redesign/copy/chrome";
import { MoonIcon, SunIcon, type ServiceSlug } from "@/components/redesign/icons";

/* ---------- Chișinău clock ---------- */

const CLOCK_PLACEHOLDER = "--:--:--";

/** Live HH:MM:SS in Europe/Chisinau. Server and first client render show "--:--:--". */
export function useChisinauTime(): string {
  const [time, setTime] = useState(CLOCK_PLACEHOLDER);
  useEffect(() => {
    let fmt: Intl.DateTimeFormat;
    try {
      fmt = new Intl.DateTimeFormat("ro-MD", {
        timeZone: "Europe/Chisinau",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    } catch {
      return;
    }
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function Clock({ labelled = false }: { labelled?: boolean }) {
  const l = useLoc();
  const time = useChisinauTime();
  return (
    <span
      className="clock"
      role={labelled ? "timer" : undefined}
      aria-label={labelled ? l(CHROME.clockLabel) : undefined}
      suppressHydrationWarning
    >
      {l(CHROME.clockCity)} {time}
    </span>
  );
}

/* ---------- Theme ---------- */

export function ThemeButton({ withLabel = false }: { withLabel?: boolean }) {
  const l = useLoc();
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      className={`theme-toggle${withLabel ? " mobile-menu__theme" : ""}`}
      type="button"
      onClick={toggleTheme}
      aria-pressed={dark}
      aria-label={l(dark ? CHROME.themeToLight : CHROME.themeToDark)}
    >
      <SunIcon />
      <MoonIcon />
      {withLabel && <span className="mobile-menu__theme-l">{l(CHROME.themeShort)}</span>}
    </button>
  );
}

/* ---------- Language ---------- */

/**
 * RO | RU | EN, styled as the prototype's `.lang-switch`. Switching is the app's own
 * `setLocale()` (catalog swap + `tbs_locale` cookie + `<html lang>`). When the URL carries a
 * language prefix (/ru, /en) it is moved to the chosen language too, so a reload or a shared
 * link never contradicts the choice.
 */
export function LangSwitch() {
  const l = useLoc();
  const { locale, setLocale } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  const choose = (code: Locale) => {
    if (code === locale) return;
    setLocale(code);
    // An unprefixed (Romanian) URL stays as it is: the cookie carries the choice, as before.
    if (!pathname || !isPrefixed(pathname)) return;
    const { rest } = splitLocalePath(pathname);
    const target = `${LOCALE_PREFIX[code]}${rest === "/" ? "" : rest}` || "/";
    router.replace(`${target}${window.location.search}${window.location.hash}`, { scroll: false });
  };

  return (
    <div className="lang-switch" role="group" aria-label={l(CHROME.langLabel)}>
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-current={code === locale ? "true" : undefined}
          aria-label={LOCALE_LABELS[code]}
          onClick={() => choose(code)}
        >
          {LOCALE_SHORT[code]}
        </button>
      ))}
    </div>
  );
}

function isPrefixed(pathname: string): boolean {
  return /^\/(ru|en)(\/|$)/.test(pathname);
}

/* ---------- Service prices ---------- */

/** "de la 150€" per service page, from the admin-editable services (see SERVICE_PRICE_SOURCE). */
export function useServicePrices(): Record<ServiceSlug, string> {
  const l = useLoc();
  const { services } = useSiteContent();
  const price = (slug: ServiceSlug) => {
    const id = SERVICE_PRICE_SOURCE[slug];
    if (!id) return NO_PRICE;
    const item = services.find((s) => s.id === id);
    const text = item ? l(item.price).trim() : "";
    return text || NO_PRICE;
  };
  return {
    "produs-digital": price("produs-digital"),
    "e-commerce": price("e-commerce"),
    "automatizare-api": price("automatizare-api"),
    "asistenti-ia": price("asistenti-ia"),
    "brand-ui": price("brand-ui"),
  };
}
