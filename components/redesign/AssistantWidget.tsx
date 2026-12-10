"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { lockScroll, unlockScroll } from "@/lib/redesign/scrollLock";
import { ASSISTANT_QA, CHROME, type AssistantPrices } from "@/lib/redesign/copy/chrome";
import { CloseIcon } from "@/components/redesign/icons";

const CONTACT_EMAIL = "office@tbs.md";
const SHEET_MQ = "(max-width: 720px)";

/** The glossy red orb (prototype `orb()`); gradient ids are made unique per instance. */
function Orb() {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, "");
  const a = `orbA${uid}`;
  const b = `orbB${uid}`;
  const c = `orbC${uid}`;
  return (
    <svg className="assistant__orb" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <radialGradient id={a} cx="35%" cy="28%" r="80%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".28" stopColor="#f2c4c9" />
          <stop offset=".62" stopColor="#e5263b" />
          <stop offset="1" stopColor="#6d0b18" />
        </radialGradient>
        <linearGradient id={b} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".0" />
          <stop offset=".5" stopColor="#ffffff" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={c} cx="50%" cy="100%" r="60%">
          <stop offset="0" stopColor="#ff9aa5" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff9aa5" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill={`url(#${a})`} />
      <circle cx="24" cy="24" r="22" fill={`url(#${c})`} />
      <g className="orb-spin">
        <ellipse
          cx="24"
          cy="24"
          rx="20"
          ry="7"
          fill="none"
          stroke={`url(#${b})`}
          strokeWidth="1.4"
          transform="rotate(-28 24 24)"
        />
      </g>
      <ellipse cx="17" cy="14" rx="7" ry="4.2" fill="#fff" opacity=".55" transform="rotate(-24 17 14)" />
      <circle cx="24" cy="24" r="21.5" fill="none" stroke="#fff" strokeOpacity=".25" />
    </svg>
  );
}

type Msg = { key: number; kind: "q" | "a"; i: number };

/** First number in a price label ("de la 150€" → 150). */
const euros = (s: string | undefined) => {
  const m = s ? /(\d[\d\s.]*)/.exec(s) : null;
  const n = m ? Number(m[1].replace(/[\s.]/g, "")) : NaN;
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

/**
 * "Asistent TBS" (prototype site.js `assistant`): a floating button + panel with canned answers.
 * Desktop: a panel above the button. Phones (≤720px): a bottom sheet over a scrim, swipe-down to
 * dismiss, page scroll locked while open. It waits off-screen on the first screen of long pages
 * and, on touch layouts (<1024px), tucks into the gutter while scrolling and whenever it would
 * cover something tappable.
 */
export function AssistantWidget() {
  const l = useLoc();
  const { services } = useSiteContent();

  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [tucked, setTucked] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lockedRef = useRef(false);
  const openRef = useRef(false);
  const msgKey = useRef(0);
  const timers = useRef<number[]>([]);

  const prices = useMemo<AssistantPrices>(() => {
    const p = (id: string) => euros(services.find((s) => s.id === id)?.price.ro);
    return { site: p("site"), automation: p("automation"), crm: p("crm"), mobile: p("mobile"), shop: p("shop") };
  }, [services]);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const set = useCallback((next: boolean) => {
    if (next) setTucked(false);
    setOpen(next);
  }, []);

  /* open / close side effects: scroll lock on phones, focus */
  useEffect(() => {
    openRef.current = open;
    const lock = open && window.matchMedia(SHEET_MQ).matches;
    if (lock !== lockedRef.current) {
      lockedRef.current = lock;
      if (lock) lockScroll();
      else unlockScroll();
    }
    if (panelRef.current) panelRef.current.style.transform = "";
    if (open) {
      const t = window.setTimeout(
        () => wrapRef.current?.querySelector<HTMLElement>(".assistant__q")?.focus({ preventScroll: true }),
        60,
      );
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      if (lockedRef.current) {
        lockedRef.current = false;
        unlockScroll();
      }
    },
    [],
  );

  const closeAndFocus = useCallback(() => {
    set(false);
    fabRef.current?.focus({ preventScroll: true });
  }, [set]);

  /* Escape + a press outside close it */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAndFocus();
    };
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) set(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open, set, closeAndFocus]);

  /* first screen of a long page: stay out of the way until the reader scrolls */
  useEffect(() => {
    const check = () =>
      setWaiting(
        window.scrollY < window.innerHeight * 0.5 &&
          document.documentElement.scrollHeight > window.innerHeight * 2 &&
          !openRef.current,
      );
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  /* touch layouts (<1024): never sit on top of something tappable */
  useEffect(() => {
    let t = 0;
    let raf = 0;
    const covers = () => {
      const wrap = wrapRef.current;
      if (!wrap) return false;
      const r = wrap.getBoundingClientRect(); // the wrapper is never transformed: the resting slot
      if (!r.width) return false;
      const xs = [r.left + 6, r.left + r.width / 2, r.right - 6];
      const ys = [r.top + 6, r.top + r.height / 2, r.bottom - 6];
      for (const x of xs) {
        for (const y of ys) {
          for (const el of document.elementsFromPoint(x, y)) {
            if (wrap.contains(el)) continue;
            if (el.closest("a[href], button, input, select, textarea, label, summary, .calc-dock")) return true;
            break;
          }
        }
      }
      return false;
    };
    const settle = () => {
      raf = 0;
      if (window.innerWidth >= 1024 || openRef.current) {
        setTucked(false);
        return;
      }
      setTucked(covers());
    };
    const onScroll = () => {
      if (window.innerWidth >= 1024 || openRef.current) return;
      setTucked(true);
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        if (!raf) raf = window.requestAnimationFrame(settle);
      }, 160);
    };
    const onResize = () => {
      if (!raf) raf = window.requestAnimationFrame(settle);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    settle();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  /* swipe the sheet down to dismiss (phones) */
  const swipe = useRef<{ y0: number | null; dy: number }>({ y0: null, dy: 0 });
  const onHeadDown = (e: React.PointerEvent) => {
    if (!window.matchMedia(SHEET_MQ).matches || e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest("button")) return;
    swipe.current = { y0: e.clientY, dy: 0 };
    if (panelRef.current) panelRef.current.style.transition = "none";
  };
  const onHeadMove = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (s.y0 === null || !panelRef.current) return;
    s.dy = Math.max(0, e.clientY - s.y0);
    panelRef.current.style.transform = `translateY(${s.dy}px)`;
  };
  const onHeadEnd = () => {
    const s = swipe.current;
    if (s.y0 === null) return;
    s.y0 = null;
    if (panelRef.current) {
      panelRef.current.style.transition = "";
      panelRef.current.style.transform = "";
    }
    if (s.dy > 70) closeAndFocus();
  };

  /* keep the newest message in view */
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [msgs]);

  const ask = (i: number) => {
    setMsgs((m) => [...m, { key: ++msgKey.current, kind: "q", i }]);
    const t = window.setTimeout(
      () => setMsgs((m) => [...m, { key: ++msgKey.current, kind: "a", i }]),
      reduce() ? 0 : 280,
    );
    timers.current.push(t);
  };

  const cls = `assistant${open ? " is-open" : ""}${waiting && !open ? " is-waiting" : ""}${
    tucked && !open ? " is-tucked" : ""
  }`;

  return (
    <div ref={wrapRef} className={cls}>
      <div className="assistant__scrim" aria-hidden="true" onClick={closeAndFocus} />
      <div
        ref={panelRef}
        className="assistant__panel"
        id="assistant-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby="assistant-title"
        inert={!open}
      >
        <div
          className="assistant__head"
          style={{ touchAction: "none" }}
          onPointerDown={onHeadDown}
          onPointerMove={onHeadMove}
          onPointerUp={onHeadEnd}
          onPointerCancel={onHeadEnd}
        >
          <span className="assistant__grab" aria-hidden="true" />
          <Orb />
          <div>
            <div className="assistant__title" id="assistant-title">
              {l(CHROME.assistantName)}
            </div>
            <div className="assistant__sub">{l(CHROME.assistantSub)}</div>
          </div>
          <button className="assistant__close" type="button" aria-label={l(CHROME.assistantClose)} onClick={closeAndFocus}>
            <CloseIcon />
          </button>
        </div>
        <div ref={bodyRef} className="assistant__body" aria-live="polite">
          <div className="assistant__msg">{l(CHROME.assistantHello)}</div>
          {msgs.map((m) => {
            const qa = ASSISTANT_QA[m.i];
            return m.kind === "q" ? (
              <div key={m.key} className="assistant__msg assistant__msg--me">
                {l(qa.q)}
              </div>
            ) : (
              <div key={m.key} className="assistant__msg">
                {l(qa.a(prices))}
              </div>
            );
          })}
        </div>
        <div className="assistant__qs">
          {ASSISTANT_QA.map((qa, i) => (
            <button key={i} className="assistant__q" type="button" onClick={() => ask(i)}>
              {l(qa.q)}
            </button>
          ))}
        </div>
        <div className="assistant__foot">
          {l(CHROME.assistantFoot)} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </div>
      </div>
      <button
        ref={fabRef}
        className="assistant__fab"
        type="button"
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={l(CHROME.assistantOpen)}
        onClick={() => set(!open)}
      >
        <Orb />
        <span className="assistant__label">{l(CHROME.assistantName)}</span>
      </button>
    </div>
  );
}
