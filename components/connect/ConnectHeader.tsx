"use client";

import { usePathname, useRouter } from "next/navigation";
import { CHROME } from "@/lib/redesign/copy/chrome";
import { CONNECT } from "@/lib/connect/copy";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { LOCALE_LABELS, LOCALE_PREFIX, LOCALE_SHORT, splitLocalePath, type Locale } from "@/lib/i18n/locales";
import { ChromeLink, useChromeLocation } from "@/components/redesign/chrome/ChromeLink";
import { BrandMark } from "@/components/redesign/BrandLogo";
import styles from "./ConnectHeader.module.css";

const TABS = [
  { href: "/feedback", label: CONNECT.tabFeedback },
  { href: "/contacts", label: CONNECT.tabContacts },
];

/** The only chrome of /feedback and /contacts: the logo, the two tabs and the language pill. */
export function ConnectHeader() {
  const l = useLoc();
  const { rest } = useChromeLocation();
  return (
    <>
      <a className="skip-link" href="#main">
        {l(CHROME.skipLink)}
      </a>
      <header className={styles.header}>
        <ChromeLink className={styles.logo} href="/" aria-label={l(CHROME.logoLabel)}>
          <BrandMark className={styles.mark} />
        </ChromeLink>
        <nav className={styles.tabs} aria-label={l(CONNECT.tabsLabel)}>
          {TABS.map(({ href, label }) => (
            <ChromeLink key={href} className={styles.tab} href={href} aria-current={rest === href ? "page" : undefined}>
              {l(label)}
            </ChromeLink>
          ))}
        </nav>
        <LanguagePill />
      </header>
    </>
  );
}

/**
 * RO | RU, as in the mockup; EN is offered only to a visitor already reading in English. Switching
 * works like the main site's LangSwitch: `setLocale()`, and a /ru or /en prefix in the URL follows
 * the choice (an unprefixed URL stays as it is, the cookie carries the language).
 */
function LanguagePill() {
  const l = useLoc();
  const { locale, setLocale } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const options: Locale[] = locale === "en" ? ["ro", "ru", "en"] : ["ro", "ru"];

  const choose = (code: Locale) => {
    if (code === locale) return;
    setLocale(code);
    if (!pathname || !/^\/(ru|en)(\/|$)/.test(pathname)) return;
    const { rest } = splitLocalePath(pathname);
    const target = `${LOCALE_PREFIX[code]}${rest === "/" ? "" : rest}` || "/";
    router.replace(`${target}${window.location.search}${window.location.hash}`, { scroll: false });
  };

  return (
    <div className={styles.langs} role="group" aria-label={l(CHROME.langLabel)} data-wide={options.length > 2 || undefined}>
      {options.map((code) => (
        <button
          key={code}
          className={styles.lang}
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
