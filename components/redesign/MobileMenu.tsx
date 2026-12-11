"use client";

import type { CSSProperties, Ref } from "react";
import { useLoc } from "@/lib/i18n/content";
import { CHROME, SERVICE_NAV } from "@/lib/redesign/copy/chrome";
import { ArrowIcon, ChevronIcon, ServiceIcon, type ServiceSlug } from "@/components/redesign/icons";
import { ChromeLink, useChromeLocation } from "@/components/redesign/chrome/ChromeLink";
import { Clock, LangSwitch, ThemeButton } from "@/components/redesign/chrome/controls";

export const MOBILE_MENU_ID = "mobile-menu";

/** Staggered row entrance (`.mobile-menu.is-open … animation-delay: calc(var(--i) …)`). */
const row = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * The phone / tablet menu sheet (<1024px), markup 1:1 with the prototype. State, focus trap,
 * Escape, inert and the scroll lock live in SiteHeader, which owns the burger button.
 */
export function MobileMenu({
  open,
  prices,
  onNavigate,
  onQuote,
  ref,
}: {
  open: boolean;
  prices: Record<ServiceSlug, string>;
  onNavigate: () => void;
  /** The "Cere ofertă" CTA: SiteHeader closes the sheet and opens the quote dialog. */
  onQuote: () => void;
  ref?: Ref<HTMLDivElement>;
}) {
  const l = useLoc();
  const { rest } = useChromeLocation();

  const company = [
    { href: "/#echipa", label: CHROME.team },
    { href: "/#parteneri", label: CHROME.partners },
    { href: "/portofoliu", label: CHROME.works, current: rest === "/portofoliu" },
    { href: "/#despre", label: CHROME.about },
  ];

  return (
    <div
      ref={ref}
      className={`mobile-menu${open ? " is-open" : ""}`}
      id={MOBILE_MENU_ID}
      aria-label={l(CHROME.menuLabel)}
      inert={!open}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) onNavigate();
      }}
    >
      <div className="mobile-menu__group mobile-menu__group--svc">
        <span className="mobile-menu__label">{l(CHROME.services)}</span>
        {SERVICE_NAV.map((s, i) => (
          <ChromeLink
            key={s.slug}
            className="mobile-menu__link mobile-menu__link--svc"
            href={`/servicii/${s.slug}`}
            aria-current={rest === `/servicii/${s.slug}` ? "page" : undefined}
            style={row(i)}
          >
            <ServiceIcon slug={s.slug} />
            <span className="mobile-menu__text">
              {l(s.name)}
              <small>{l(s.desc)}</small>
            </span>
            <span className="price">{prices[s.slug]}</span>
          </ChromeLink>
        ))}
      </div>
      <div className="mobile-menu__group">
        <span className="mobile-menu__label">{l(CHROME.company)}</span>
        {company.map((c, i) => (
          <ChromeLink
            key={c.href}
            className="mobile-menu__link"
            href={c.href}
            aria-current={c.current ? "page" : undefined}
            style={row(SERVICE_NAV.length + i)}
          >
            {l(c.label)}
            <ChevronIcon className="mobile-menu__chev" />
          </ChromeLink>
        ))}
      </div>
      <div className="mobile-menu__foot" style={row(SERVICE_NAV.length + company.length)}>
        <LangSwitch />
        <ThemeButton withLabel />
        <Clock />
      </div>
      <div className="mobile-menu__cta" style={row(SERVICE_NAV.length + company.length + 1)}>
        <button className="btn btn--primary" type="button" aria-haspopup="dialog" onClick={onQuote}>
          {l(CHROME.cta)} <ArrowIcon />
        </button>
      </div>
    </div>
  );
}
