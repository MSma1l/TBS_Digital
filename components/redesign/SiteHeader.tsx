"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { lockScroll, unlockScroll } from "@/lib/redesign/scrollLock";
import { CHROME, SERVICE_NAV, allProjectsCount } from "@/lib/redesign/copy/chrome";
import { CaretIcon, ServiceIcon } from "@/components/redesign/icons";
import { ChromeLink, useChromeLocation } from "@/components/redesign/chrome/ChromeLink";
import { Clock, LangSwitch, ThemeButton, useServicePrices } from "@/components/redesign/chrome/controls";
import { MOBILE_MENU_ID, MobileMenu } from "@/components/redesign/MobileMenu";
import { BrandMark } from "@/components/redesign/BrandLogo";
import { QuoteModal } from "@/components/redesign/QuoteModal";

/** Elements made inert behind the open menu sheet (prototype `outside()`). */
const OUTSIDE = "main, .site-footer, .assistant, .skip-link";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- desktop dropdown ---------- */

type DropdownId = "servicii" | "companie";

function NavDropdown({
  id,
  label,
  wide,
  open,
  onOpen,
  onClose,
  children,
}: {
  id: DropdownId;
  label: string;
  wide?: boolean;
  open: boolean;
  onOpen: (id: DropdownId) => void;
  onClose: (id: DropdownId) => void;
  children: ReactNode;
}) {
  const itemRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && open) {
      onClose(id);
      triggerRef.current?.focus({ preventScroll: true });
    }
    if (e.key === "ArrowDown" && document.activeElement === triggerRef.current) {
      e.preventDefault();
      onOpen(id);
      // The panel is in the DOM already (only hidden), so its first link can take focus now.
      window.requestAnimationFrame(() => panelRef.current?.querySelector("a")?.focus({ preventScroll: true }));
    }
  };

  return (
    <div
      ref={itemRef}
      className="nav__item"
      data-dropdown=""
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse" || !fine()) return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onOpen(id), 60);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse" || !fine()) return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onClose(id), 160);
      }}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!itemRef.current?.contains(e.relatedTarget as Node | null)) onClose(id);
      }}
    >
      <button
        ref={triggerRef}
        className="nav__trigger"
        type="button"
        aria-expanded={open}
        aria-controls={`dd-${id}`}
        onClick={(e) => {
          e.stopPropagation();
          if (open) onClose(id);
          else onOpen(id);
        }}
      >
        {label} <CaretIcon />
      </button>
      <div
        ref={panelRef}
        className={`dropdown${wide ? " dropdown--wide" : ""}${open ? " is-open" : ""}`}
        id={`dd-${id}`}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) onClose(id);
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------- header ---------- */

/**
 * The redesign's site header (prototype `.site-header`) + the phone/tablet menu sheet.
 * Rendered once by app/(site)/layout.tsx, so it is on every public page.
 */
export function SiteHeader() {
  const l = useLoc();
  const { locale } = useLanguage();
  const { projects } = useSiteContent();
  const prices = useServicePrices();
  const { rest } = useChromeLocation();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState<DropdownId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  /** Where focus goes when the quote dialog closes: the header CTA, or the burger after the menu CTA. */
  const quoteReturnRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const lockedRef = useRef(false);
  const focusBurgerOnClose = useRef(false);

  /* header shadow once the page moves */
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 8);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  /* dropdowns: a click anywhere else closes them */
  useEffect(() => {
    if (!dropdown) return;
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setDropdown(null);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [dropdown]);

  const openDropdown = useCallback((id: DropdownId) => setDropdown(id), []);
  const closeDropdown = useCallback((id: DropdownId) => setDropdown((cur) => (cur === id ? null : cur)), []);

  const closeMenu = useCallback((focusBurger = false) => {
    focusBurgerOnClose.current = focusBurger;
    setMenuOpen(false);
  }, []);

  /* "Cere ofertă": one quote dialog for the header button and the menu sheet's CTA */
  const openQuote = useCallback((returnTo: HTMLElement | null) => {
    quoteReturnRef.current = returnTo;
    setDropdown(null);
    setQuoteOpen(true);
  }, []);
  const closeQuote = useCallback(() => setQuoteOpen(false), []);

  /* menu sheet: root class, inert page, scroll lock, focus */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("menu-open", menuOpen);
    const outside = Array.from(document.querySelectorAll<HTMLElement>(OUTSIDE));
    outside.forEach((el) => el.toggleAttribute("inert", menuOpen));
    if (menuOpen && !lockedRef.current) {
      lockedRef.current = true;
      lockScroll();
    } else if (!menuOpen && lockedRef.current) {
      lockedRef.current = false;
      unlockScroll();
    }
    let t: number | undefined;
    if (menuOpen) {
      t = window.setTimeout(
        () => menuRef.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true }),
        prefersReducedMotion() ? 0 : 120,
      );
    } else if (focusBurgerOnClose.current) {
      focusBurgerOnClose.current = false;
      // sticky header: a plain focus() would smooth-scroll the page to the top
      burgerRef.current?.focus({ preventScroll: true });
    }
    return () => window.clearTimeout(t);
  }, [menuOpen]);

  /* release everything if the header unmounts with the menu open */
  useEffect(
    () => () => {
      document.documentElement.classList.remove("menu-open");
      document.querySelectorAll<HTMLElement>(OUTSIDE).forEach((el) => el.removeAttribute("inert"));
      if (lockedRef.current) {
        lockedRef.current = false;
        unlockScroll();
      }
    },
    [],
  );

  /* menu sheet: Escape, Tab trap, outside tap, resize to desktop, hash change */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu(true);
        return;
      }
      if (e.key !== "Tab" || !menuRef.current || !burgerRef.current) return;
      const items = [
        burgerRef.current,
        ...Array.from(menuRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)),
      ];
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      const inside = active && items.includes(active);
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (menuRef.current?.contains(target) || headerRef.current?.contains(target)) return;
      closeMenu();
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) closeMenu();
    };
    const onHash = () => closeMenu();
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
    };
  }, [menuOpen, closeMenu]);

  /* a client navigation closes the menu, any dropdown and the quote dialog (state adjusted during render) */
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setDropdown(null);
    setQuoteOpen(false);
  }

  const skipToMain = () => {
    const main = document.querySelector<HTMLElement>("main");
    if (!main) return;
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    main.focus();
  };

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          if (document.getElementById("main")) return;
          e.preventDefault();
          skipToMain();
        }}
      >
        {l(CHROME.skipLink)}
      </a>
      <header ref={headerRef} className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="wrap site-header__inner">
          <ChromeLink className="logo" href="/" aria-label={l(CHROME.logoLabel)}>
            <BrandMark className="logo__mark" />
          </ChromeLink>
          <nav ref={navRef} className="nav" aria-label={l(CHROME.navLabel)}>
            <NavDropdown
              id="servicii"
              label={l(CHROME.services)}
              wide
              open={dropdown === "servicii"}
              onOpen={openDropdown}
              onClose={closeDropdown}
            >
              {SERVICE_NAV.map((s) => (
                <ChromeLink
                  key={s.slug}
                  className="dropdown__link"
                  href={`/servicii/${s.slug}`}
                  aria-current={rest === `/servicii/${s.slug}` ? "page" : undefined}
                >
                  <ServiceIcon slug={s.slug} />
                  <span className="dropdown__title">{l(s.name)}</span>
                  <span className="dropdown__desc">{l(s.desc)}</span>
                  <span className="dropdown__price price">{prices[s.slug]}</span>
                </ChromeLink>
              ))}
            </NavDropdown>
            <NavDropdown
              id="companie"
              label={l(CHROME.company)}
              open={dropdown === "companie"}
              onOpen={openDropdown}
              onClose={closeDropdown}
            >
              <ChromeLink className="dropdown__link dropdown__link--plain" href="/#echipa">
                <span className="dropdown__title">{l(CHROME.team)}</span>
                <span className="dropdown__desc">{l(CHROME.teamDesc)}</span>
              </ChromeLink>
              <ChromeLink className="dropdown__link dropdown__link--plain" href="/#parteneri">
                <span className="dropdown__title">{l(CHROME.partners)}</span>
                <span className="dropdown__desc">{l(CHROME.partnersDesc)}</span>
              </ChromeLink>
              <ChromeLink
                className="dropdown__link dropdown__link--plain"
                href="/portofoliu"
                aria-current={rest === "/portofoliu" ? "page" : undefined}
              >
                <span className="dropdown__title">{l(CHROME.works)}</span>
                <span className="dropdown__desc">{allProjectsCount(projects.length, locale)}</span>
              </ChromeLink>
            </NavDropdown>
            <div className="nav__item">
              <ChromeLink className="nav__link" href="/#despre">
                {l(CHROME.about)}
              </ChromeLink>
            </div>
          </nav>
          <div className="header-tools">
            <Clock labelled />
            <LangSwitch />
            <ThemeButton />
            <button
              ref={ctaRef}
              className="btn btn--primary btn--sm"
              type="button"
              aria-haspopup="dialog"
              onClick={() => openQuote(ctaRef.current)}
            >
              {l(CHROME.cta)}
            </button>
            <button
              ref={burgerRef}
              className="menu-toggle"
              type="button"
              aria-controls={MOBILE_MENU_ID}
              aria-expanded={menuOpen}
              aria-label={l(menuOpen ? CHROME.menuClose : CHROME.menuOpen)}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className="menu-toggle__bars">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu
        ref={menuRef}
        open={menuOpen}
        prices={prices}
        onNavigate={() => closeMenu()}
        onQuote={() => {
          // the sheet (and its CTA) goes inert; focus comes back to the burger instead
          closeMenu();
          openQuote(burgerRef.current);
        }}
      />
      {quoteOpen && <QuoteModal onClose={closeQuote} returnFocusTo={quoteReturnRef} />}
    </>
  );
}
