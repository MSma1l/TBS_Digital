"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import { loc, type LocalizedText } from "@/lib/i18n/content";
import type { Locale } from "@/lib/i18n/locales";
import { PF_COPY } from "@/lib/redesign/copy/portfolio";
import { pad, type PfProject } from "./model";
import { ProjectLink, ProjectMeta, ProjectShot } from "./ProjectCard";
import { FINE_QUERY, REDUCE_QUERY, matches, useMedia } from "./useMedia";

type Props = {
  locale: Locale;
  projects: PfProject[];
  /** Indexes into `projects` that pass the current filter, in order. */
  list: number[];
  /** Index into `projects` of the featured project. */
  current: number;
  onSelect: (index: number) => void;
};

/**
 * Featured viewer + thumbnail strip (prototype `.pf-viewer` / `.pf-thumbs`, pages.js "viewer"):
 * cross-fade on change, prev/next, arrow keys, swipe on touch, and a "Derulează" control that
 * scrolls a tall screenshot through the browser frame (on hover for fine pointers).
 */
export function FeaturedViewer({ locale, projects, list, current, onSelect }: Props) {
  const t = (v: LocalizedText) => loc(v, locale);
  const reduce = useMedia(REDUCE_QUERY);
  const fine = useMedia(FINE_QUERY);

  /* The project actually drawn; lags `current` by the fade-out (180ms). */
  const [shown, setShown] = useState(current);
  const [entering, setEntering] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const swapT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* Scroll-through state for the drawn screenshot. */
  const [scroll, setScroll] = useState<{ y: number; dur: number } | null>(null);
  const [scrollOn, setScrollOn] = useState(false);
  const [hover, setHover] = useState(false);

  const out = current !== shown || entering;
  const pos = Math.max(0, list.indexOf(current));
  const p = projects[shown] ?? projects[current];

  /* Swap: fade the old frame + text out (they are "out" while `current` is ahead of `shown`),
     draw the new project already faded, then let it fade in on the next frame. */
  useEffect(() => {
    if (current === shown) return;
    const reduced = matches(REDUCE_QUERY);
    swapT.current = setTimeout(
      () => {
        flushSync(() => {
          setShown(current);
          setEntering(!reduced);
          setScroll(null);
          setScrollOn(false);
          setHover(false);
        });
        if (reduced) return;
        frameRef.current?.getBoundingClientRect();
        requestAnimationFrame(() => setEntering(false));
      },
      reduced ? 0 : 180,
    );
    return () => clearTimeout(swapT.current);
  }, [current, shown]);

  /* Keep the current thumb in view when the strip overflows. */
  useEffect(() => {
    const strip = thumbsRef.current;
    const cur = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !cur || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo?.({
      left: cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2,
      behavior: matches(REDUCE_QUERY) ? "auto" : "smooth",
    });
  }, [current]);

  const measure = useCallback(() => {
    const img = imgRef.current;
    const view = viewRef.current;
    if (!img || !view) return;
    const over = img.getBoundingClientRect().height - view.getBoundingClientRect().height;
    setScroll(over > 12 ? { y: -Math.round(over), dur: Math.round(Math.max(1400, Math.min(4200, over * 11))) } : null);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [shown, measure]);

  const go = useCallback(
    (delta: number) => {
      if (!list.length) return;
      const k = (pos + delta + list.length) % list.length;
      onSelect(list[k]);
    },
    [list, pos, onSelect],
  );

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("input, textarea")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  }

  /* Swipe on the featured frame (touch + pen; mouse keeps the buttons and arrow keys). */
  const drag = useRef({ id: -1, x0: 0, y0: 0, dx: 0, axis: "" as "" | "x" | "y", moved: false });
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" || (e.target as HTMLElement).closest(".pf-scroll")) return;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, axis: "", moved: false };
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const f = frameRef.current;
    if (e.pointerId !== d.id || !f) return;
    const mx = e.clientX - d.x0;
    const my = e.clientY - d.y0;
    if (!d.axis) {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      d.axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
      if (d.axis === "x") {
        f.classList.add("is-drag");
        try {
          e.currentTarget.setPointerCapture(d.id);
        } catch {
          /* capture is best-effort */
        }
      }
    }
    if (d.axis !== "x") return;
    d.dx = mx;
    d.moved = true;
    if (!matches(REDUCE_QUERY)) f.style.transform = `translateX(${(mx * 0.6).toFixed(1)}px) rotate(${(mx * 0.006).toFixed(2)}deg)`;
  }
  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (e.pointerId !== d.id) return;
    d.id = -1;
    const f = frameRef.current;
    if (!f) return;
    f.classList.remove("is-drag");
    f.style.transform = "";
    if (d.axis === "x" && Math.abs(d.dx) > 48) go(d.dx < 0 ? 1 : -1);
    setTimeout(() => {
      d.moved = false;
    }, 0);
  }

  function toggleScroll() {
    setScrollOn((on) => !on);
  }

  const scrolling = !!scroll && (scrollOn || (hover && fine && !reduce));
  const viewerStyle = { "--p-bg": p.bg, "--p-fg": p.fg, "--p-accent": p.accent } as CSSProperties;
  const frameStyle = scroll
    ? ({ "--scroll-y": `${scroll.y}px`, "--scroll-dur": `${scroll.dur}ms` } as CSSProperties)
    : undefined;
  const frameCls = `pf-frame${p.phone ? " pf-frame--phone" : ""}${out ? " is-out" : ""}${scrolling ? " is-scrolling" : ""}`;

  return (
    <div className="wrap" data-feature onKeyDown={onKeyDown}>
      <h2 className="sr-only" id="ft-title">
        {t(PF_COPY.featuredTitle)}
      </h2>
      <div
        className="pf-viewer reveal"
        data-viewer
        data-current={current}
        tabIndex={0}
        role="region"
        aria-roledescription={t(PF_COPY.carousel)}
        aria-label={t(PF_COPY.viewerLabel)}
        style={viewerStyle}
      >
        <div
          className="pf-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <div data-frame>
            <div key={p.id} className={frameCls} data-frame-in ref={frameRef} style={frameStyle}>
              {p.phone ? (
                <ProjectShot p={p} />
              ) : (
                <div className={`browser${p.dark ? " browser--dark" : ""}`}>
                  <div className="browser__bar">
                    <span className="browser__dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="browser__url">{p.urlLabel}</span>
                  </div>
                  <div
                    className="browser__view"
                    ref={viewRef}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
                    onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
                    onClick={() => {
                      if (!fine && scroll && !drag.current.moved) toggleScroll();
                    }}
                  >
                    {p.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img ref={imgRef} src={p.img} width={p.w} height={p.h} alt={p.alt} onLoad={measure} />
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="pf-scroll" data-scroll hidden={!scroll || p.phone}>
            <button className="btn btn--sm" type="button" aria-pressed={scrollOn} onClick={toggleScroll}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M8 3v10M4 9l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{scrollOn ? t(PF_COPY.scrollBack) : t(PF_COPY.scroll)}</span>
            </button>
          </div>
        </div>
        <div className={`pf-info${out ? " is-out" : ""}`} aria-live="polite">
          <ProjectMeta p={p} />
          <h3 className="pf-info__name">{p.name}</h3>
          <p className="pf-info__desc">{p.desc}</p>
          <div>
            {p.href ? (
              <ProjectLink p={p} newTab={t(PF_COPY.newTab)} />
            ) : (
              <span className="pf-hint">{p.status === "soon" ? t(PF_COPY.hintSoon) : t(PF_COPY.hintPrivate)}</span>
            )}
          </div>
          <div className="pf-info__nav">
            <button className="btn btn--icon" type="button" aria-label={t(PF_COPY.prev)} onClick={() => go(-1)}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  d="M10 3.5 5.5 8l4.5 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button className="btn btn--icon" type="button" aria-label={t(PF_COPY.next)} onClick={() => go(1)}>
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  d="M6 3.5 10.5 8 6 12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className="pf-count">
              <b>{pad(pos + 1)}</b> / <span>{pad(list.length)}</span>
            </span>
          </div>
        </div>
      </div>
      <div className="pf-thumbs reveal reveal-d1" aria-label={t(PF_COPY.thumbsLabel)} ref={thumbsRef}>
        {projects.map((q, i) => (
          <button
            key={q.id}
            className="pf-thumb"
            type="button"
            data-thumb={i}
            aria-current={i === current ? "true" : "false"}
            hidden={!list.includes(i)}
            style={{ "--t-bg": q.bg } as CSSProperties}
            onClick={() => onSelect(i)}
          >
            <span className="pf-thumb__img">
              {q.img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={q.img} width={q.w} height={q.h} alt="" loading="lazy" decoding="async" />
              ) : null}
            </span>
            <span>{q.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
