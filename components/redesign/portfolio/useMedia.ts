"use client";

import { useSyncExternalStore } from "react";

/** A media query as live state; `false` on the server and before hydration. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener?.("change", cb);
      return () => mq.removeEventListener?.("change", cb);
    },
    () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query).matches : false),
    () => false,
  );
}

/** Imperative read, for event handlers that run after mount. */
export function matches(query: string): boolean {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(query).matches;
}

export const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
export const FINE_QUERY = "(hover: hover) and (pointer: fine)";
export const NARROW_QUERY = "(max-width: 767.98px)";
