"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import {
  LOCALES,
  LOCALE_LABELS,
  LOCALE_PREFIX,
  LOCALE_SHORT,
  splitLocalePath,
  type Locale,
} from "@/lib/i18n/locales";
import styles from "./InternLangSelect.module.css";

/** Names the control in all three languages, like the main site's switcher. */
const GROUP_LABEL = "Limbă / Язык / Language";

/**
 * The round "🌐 RO ⌄" language dropdown of the /intern (Think & Build Studio) section.
 *
 * Switching uses the app's own mechanism — `setLocale()` from `LanguageProvider` swaps the
 * catalog, writes the `tbs_locale` cookie and syncs `<html lang>` — and then moves the address
 * to the same /intern/... page under the chosen language's prefix (`/ru/intern/atelier`), so the
 * URL, a reload and a shared link all agree with what is on screen. The rewrites in
 * next.config.ts serve `/ru/*` and `/en/*` from the same routes.
 */
export default function InternLangSelect({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { locale, setLocale } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const listId = `intern-lang-${useId()}`;

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const options = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    (options.find((o) => o.dataset.locale === locale) ?? options[0])?.focus();
  }, [open, locale]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (!root || (event.target instanceof Node && root.contains(event.target))) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  const choose = (next: Locale) => {
    close(true);
    if (next === locale) return;
    setLocale(next);
    const { pathname, search, hash } = window.location;
    const { rest } = splitLocalePath(pathname);
    const target = `${LOCALE_PREFIX[next]}${rest === "/" && next !== "ro" ? "" : rest}` || "/";
    router.replace(`${target}${search}${hash}`, { scroll: false });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    const isDown = event.key === "ArrowDown";
    const isUp = event.key === "ArrowUp";
    if (!open) {
      if (isDown || isUp) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (!isDown && !isUp && event.key !== "Home" && event.key !== "End") return;
    const options = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    if (options.length === 0) return;
    event.preventDefault();
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    let next = 0;
    if (event.key === "End") next = options.length - 1;
    else if (isDown) next = index < 0 ? 0 : (index + 1) % options.length;
    else if (isUp) next = index <= 0 ? options.length - 1 : index - 1;
    options[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${tone === "dark" ? styles.dark : styles.light}`}
      role="group"
      aria-label={GROUP_LABEL}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!open) return;
        const next = event.relatedTarget;
        if (next instanceof Node && rootRef.current?.contains(next)) return;
        setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${GROUP_LABEL}: ${LOCALE_LABELS[locale]}`}
        onClick={() => setOpen((v) => !v)}
      >
        <GlobeIcon />
        <span className={styles.code}>{LOCALE_SHORT[locale]}</span>
        <ChevronIcon />
      </button>
      <div ref={listRef} id={listId} className={styles.menu} hidden={!open}>
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            data-locale={code}
            aria-pressed={code === locale}
            className={styles.option}
            onClick={() => choose(code)}
          >
            <span className={styles.optionCode}>{LOCALE_SHORT[code]}</span>
            <span>{LOCALE_LABELS[code]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg className={styles.globe} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
