"use client";

/**
 * Small behaviours the home sections share — ported from the prototype's assets/site.js
 * (marquee, carousels, snap dots, tilt) so each section stays a thin view.
 */
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type RefObject,
} from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { LOCALE_PREFIX } from "@/lib/i18n/locales";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function hasFinePointer(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
}

/** `path` ("/servicii/x") under the active language's prefix ("/ru/servicii/x"). */
export function useLocalePath(): (path: string) => string {
  const { locale } = useLanguage();
  return useCallback(
    (path: string) => {
      const prefix = LOCALE_PREFIX[locale];
      if (!prefix) return path;
      return path === "/" ? prefix : `${prefix}${path}`;
    },
    [locale],
  );
}

/** A link to another page of the site, in the active language. */
export function LocaleLink({ href, ...rest }: ComponentPropsWithoutRef<"a"> & { href: string }) {
  const to = useLocalePath();
  return <Link href={to(href)} {...rest} />;
}

/** Toggle `className` on `ref` while it is outside the viewport (pauses CSS loops). */
export function useOffscreenClass(ref: RefObject<HTMLElement | null>, className = "is-offscreen") {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      el.classList.toggle(className, !entries[0].isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, className]);
}

/** Prototype `[data-carousel]`: prev/next scroll the track by one item; buttons disable at the ends. */
export function useCarousel(trackRef: RefObject<HTMLElement | null>) {
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      setAtStart(track.scrollLeft <= 2);
      setAtEnd(track.scrollLeft >= max);
    };
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [trackRef]);

  const scrollByItem = useCallback(
    (dir: 1 | -1) => {
      const track = trackRef.current;
      if (!track) return;
      const first = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 16;
      const step = first ? first.getBoundingClientRect().width + gap : track.clientWidth;
      track.scrollBy({ left: dir * step, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    [trackRef],
  );

  return { atStart, atEnd, prev: () => scrollByItem(-1), next: () => scrollByItem(1) };
}

/**
 * Prototype `[data-snap-dots]`: position dots (and an optional "01 / 09" counter) under a
 * horizontal scroll-snap row. The stylesheet hides them at >= 1024px.
 */
export function SnapDots({
  trackRef,
  count,
  withCount = false,
}: {
  trackRef: RefObject<HTMLElement | null>;
  count: number;
  withCount?: boolean;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const items = Array.from(track.children) as HTMLElement[];
      if (!items.length) return;
      const tr = track.getBoundingClientRect();
      const cs = getComputedStyle(track);
      const pad = parseFloat(cs.scrollPaddingInlineStart) || parseFloat(cs.paddingLeft) || 0;
      let best = 0;
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 4) best = items.length - 1;
      else {
        let bd = Infinity;
        items.forEach((it, i) => {
          const d = Math.abs(it.getBoundingClientRect().left - tr.left - pad);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
      }
      setCurrent(best);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    track.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [trackRef, count]);

  if (count < 2) return null;
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
  return (
    <div className="snap-ui">
      <span className="snap-dots" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={i} className={i === current ? "is-on" : undefined} />
        ))}
      </span>
      {withCount && (
        <span className="snap-count" aria-hidden="true">
          <b>{pad(current + 1)}</b> / {pad(count)}
        </span>
      )}
    </div>
  );
}

/** Prototype `[data-tilt]`: a subtle pointer tilt on fine pointers, none with reduced motion. */
export function useTilt<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !hasFinePointer()) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `perspective(1200px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-2px)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.style.transform = "";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return ref;
}

/** "Captură de ecran {name}" → filled. */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));
}

/** First number in an admin price string ("de la 1 200€" → 1200), or null. */
export function priceNumber(text: string): number | null {
  const m = /(\d[\d\s.,]*)/.exec(text);
  if (!m) return null;
  const n = parseInt(m[1].replace(/[\s.,]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
