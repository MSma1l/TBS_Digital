/**
 * iOS-safe, reference-counted page scroll lock (port of the prototype's
 * `window.TBS.lockScroll`). Fixes <body> via `html.is-locked` (see
 * app/(site)/redesign/site.css), keeps the scrollbar gutter, and restores the
 * exact scroll position on release.
 *
 * Every `lockScroll()` must be paired with one `unlockScroll()`; the lock is
 * released when the last holder lets go (mobile menu + assistant sheet can
 * overlap without fighting).
 */
let locks = 0;
let lockY = 0;

export function lockScroll(): void {
  if (typeof window === "undefined") return;
  if (locks++ > 0) return;
  const root = document.documentElement;
  const body = document.body;
  lockY = window.scrollY;
  const scrollbar = window.innerWidth - root.clientWidth;
  body.style.top = `${-lockY}px`;
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  root.classList.add("is-locked");
}

export function unlockScroll(): void {
  if (typeof window === "undefined") return;
  if (locks === 0 || --locks > 0) return;
  const root = document.documentElement;
  const body = document.body;
  root.classList.remove("is-locked");
  body.style.top = "";
  body.style.paddingRight = "";
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, lockY);
  root.style.scrollBehavior = prev;
}

/** Test helper: drop every outstanding lock without touching scroll. */
export function __resetScrollLock(): void {
  locks = 0;
  if (typeof document !== "undefined") {
    document.documentElement.classList.remove("is-locked");
    document.body.style.top = "";
    document.body.style.paddingRight = "";
  }
}
