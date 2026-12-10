"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is (near) the viewport. The decorative loops of the page (string
 * lights, snowfall) pause off-screen through this; without IntersectionObserver they just run.
 */
export function useOnScreen(ref: RefObject<Element | null>, rootMargin = "80px"): boolean {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return onScreen;
}
