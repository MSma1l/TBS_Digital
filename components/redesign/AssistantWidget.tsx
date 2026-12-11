"use client";

import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useLoc } from "@/lib/i18n/content";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useSiteContent } from "@/lib/siteContent";
import { lockScroll, unlockScroll } from "@/lib/redesign/scrollLock";
import { ASSISTANT_SUGGESTIONS, CHROME } from "@/lib/redesign/copy/chrome";
import { CloseIcon } from "@/components/redesign/icons";
import { ApiError, askAssistant, type AssistantMessage } from "@/lib/api";

/** Fallback when the admin content has no e-mail contact. */
const OFFICE_EMAIL = "office@tbs.md";
const SHEET_MQ = "(max-width: 720px)";
/** The API keeps at most this many turns of context, each at most MAX_CHARS long. */
const MAX_TURNS = 10;
const MAX_CHARS = 1000;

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

/** A chat line. `error` lines are shown to the visitor but never sent back to the API. */
type Turn = { key: number; kind: "user" | "assistant"; text: string };
type Msg =
  | (Turn & { kind: "user" })
  | (Turn & { kind: "assistant" })
  | { key: number; kind: "error"; reason: "rate" | "failed" };

/**
 * The context sent with a question: the last MAX_TURNS user/assistant turns, starting with the
 * visitor and without a question that never got an answer (a failed send followed by a retry).
 */
function chatHistory(msgs: Msg[]): AssistantMessage[] {
  const turns = msgs.filter((m): m is Turn => m.kind !== "error");
  const kept = turns.filter((m, i) => m.kind === "assistant" || i === turns.length - 1 || turns[i + 1].kind === "assistant");
  const recent = kept.slice(-MAX_TURNS);
  while (recent.length && recent[0].kind === "assistant") recent.shift();
  return recent.map((m) => ({ role: m.kind, content: m.text.slice(0, MAX_CHARS) }));
}

/** http(s) links and e-mail addresses in a reply; everything else stays plain text. */
const LINK_RE = /(https?:\/\/[^\s<>"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/**
 * Renders a reply as text (React escapes it; line breaks are kept by `white-space: pre-wrap`).
 * Only http(s) URLs and e-mail addresses become links, built here — never markup from the reply.
 */
function ReplyText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    let raw = m[0];
    const trail = /[.,;:!?)\]]+$/.exec(raw)?.[0] ?? "";
    raw = raw.slice(0, raw.length - trail.length);
    const at = m.index ?? 0;
    if (!raw) continue;
    out.push(text.slice(last, at));
    const isUrl = /^https?:\/\//i.test(raw);
    out.push(
      isUrl ? (
        <a key={at} href={raw} target="_blank" rel="noopener noreferrer">
          {raw}
        </a>
      ) : (
        <a key={at} href={`mailto:${raw}`}>
          {raw}
        </a>
      ),
    );
    last = at + raw.length;
  }
  out.push(text.slice(last));
  return (
    <>
      {out.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 16V4M5 9l5-5 5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * "Asistent TBS": a floating button + a small chat that answers the visitor's typed questions
 * through `POST /api/assistant` (AI, or the server's FAQ fallback). The conversation lives in
 * state only — kept while the page is open, gone on reload.
 * Desktop: a panel above the button. Phones (≤720px): a bottom sheet over a scrim, swipe-down to
 * dismiss, page scroll locked while open. It waits off-screen on the first screen of long pages
 * and, on touch layouts (<1024px), tucks into the gutter while scrolling and whenever it would
 * cover something tappable.
 */
export function AssistantWidget() {
  const l = useLoc();
  const { locale } = useLanguage();
  const { contacts } = useSiteContent();
  const email = contacts.find((c) => c.type === "email")?.value.trim() || OFFICE_EMAIL;

  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [tucked, setTucked] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  /** The latest reply/error text, mirrored into a polite live region (user bubbles stay silent). */
  const [announce, setAnnounce] = useState("");

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lockedRef = useRef(false);
  const openRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const msgKey = useRef(0);
  const msgsRef = useRef<Msg[]>([]);
  const sendingRef = useRef(false);
  const mountedRef = useRef(true);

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
      // Desktop: straight into the input. Phones: a chip or the close button, so the on-screen
      // keyboard does not jump up over the sheet before the visitor chooses to type.
      const t = window.setTimeout(() => {
        const wrap = wrapRef.current;
        const target = window.matchMedia(SHEET_MQ).matches
          ? (wrap?.querySelector<HTMLElement>(".assistant__q") ?? wrap?.querySelector<HTMLElement>(".assistant__close"))
          : inputRef.current;
        target?.focus({ preventScroll: true });
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  /* phones: keep the sheet above the on-screen keyboard (iOS ignores interactive-widget) */
  useEffect(() => {
    const vv = window.visualViewport;
    const wrap = wrapRef.current;
    if (!open || !vv || !wrap) return;
    const fit = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      wrap.style.setProperty("--assistant-kb", `${Math.round(kb)}px`);
      wrap.style.setProperty("--assistant-vh", `${Math.round(vv.height)}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      wrap.style.removeProperty("--assistant-kb");
      wrap.style.removeProperty("--assistant-vh");
    };
  }, [open]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (lockedRef.current) {
        lockedRef.current = false;
        unlockScroll();
      }
    };
  }, []);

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
      // The path is fixed at dispatch: a suggestion chip has already left the DOM by now.
      const wrap = wrapRef.current;
      if (wrap && !e.composedPath().includes(wrap)) set(false);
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

  /* keep the newest message (or the typing dots) in view */
  useEffect(() => {
    msgsRef.current = msgs;
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [msgs, sending]);

  const push = (m: Msg) => {
    const next = [...msgsRef.current, m];
    msgsRef.current = next;
    setMsgs(next);
  };

  /** Grow the textarea with its content, up to ~4 lines (CSS max-height), then scroll inside. */
  const fitInput = () => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, MAX_CHARS);
    if (!text || sendingRef.current) return;
    sendingRef.current = true;
    push({ key: ++msgKey.current, kind: "user", text });
    setDraft("");
    window.requestAnimationFrame(fitInput);
    setSending(true);
    let reply: Msg;
    try {
      const res = await askAssistant(locale, chatHistory(msgsRef.current));
      const answer = typeof res?.reply === "string" ? res.reply.trim() : "";
      reply = answer
        ? { key: ++msgKey.current, kind: "assistant", text: answer }
        : { key: ++msgKey.current, kind: "error", reason: "failed" };
    } catch (err) {
      const rate = err instanceof ApiError && err.status === 429;
      reply = { key: ++msgKey.current, kind: "error", reason: rate ? "rate" : "failed" };
    }
    sendingRef.current = false;
    if (!mountedRef.current) return;
    push(reply);
    setSending(false);
    setAnnounce(
      reply.kind === "assistant"
        ? reply.text
        : reply.kind === "error" && reply.reason === "rate"
          ? l(CHROME.assistantRateLimited)
          : `${l(CHROME.assistantFailed)} ${email}.`,
    );
  };

  const onChip = (q: string) => {
    void send(q);
    // the chips leave with the first message: give focus a place to land
    if (window.matchMedia(SHEET_MQ).matches) bodyRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void send(draft);
  };

  const started = msgs.some((m) => m.kind === "user");
  const canSend = !sending && draft.trim().length > 0;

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
        <div ref={bodyRef} className="assistant__body" tabIndex={-1}>
          <div className="assistant__msg">{l(CHROME.assistantHello)}</div>
          {msgs.map((m) =>
            m.kind === "user" ? (
              <div key={m.key} className="assistant__msg assistant__msg--me">
                {m.text}
              </div>
            ) : m.kind === "assistant" ? (
              <div key={m.key} className="assistant__msg">
                <ReplyText text={m.text} />
              </div>
            ) : (
              <div key={m.key} className="assistant__msg assistant__msg--error">
                {m.reason === "rate" ? (
                  l(CHROME.assistantRateLimited)
                ) : (
                  <>
                    {l(CHROME.assistantFailed)} <a href={`mailto:${email}`}>{email}</a>.
                  </>
                )}
              </div>
            ),
          )}
          {sending && (
            <div className="assistant__msg assistant__typing" role="status">
              <span className="sr-only">{l(CHROME.assistantTyping)}</span>
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </div>
        {!started && (
          <div className="assistant__qs" role="group" aria-label={l(CHROME.assistantSuggestions)}>
            {ASSISTANT_SUGGESTIONS.map((q, i) => (
              <button key={i} className="assistant__q" type="button" onClick={() => onChip(l(q))}>
                {l(q)}
              </button>
            ))}
          </div>
        )}
        <form
          className="assistant__form"
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
        >
          <textarea
            ref={inputRef}
            className="assistant__input"
            rows={1}
            maxLength={MAX_CHARS}
            value={draft}
            placeholder={l(CHROME.assistantInput)}
            aria-label={l(CHROME.assistantInputLabel)}
            enterKeyHint="send"
            onChange={(e) => {
              setDraft(e.target.value);
              fitInput();
            }}
            onKeyDown={onKeyDown}
          />
          <button className="assistant__send" type="submit" aria-label={l(CHROME.assistantSend)} disabled={!canSend}>
            <SendIcon />
          </button>
        </form>
        <div className="assistant__foot">
          {l(CHROME.assistantFoot)} <a href={`mailto:${email}`}>{email}</a>.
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
