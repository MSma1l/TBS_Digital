"use client";

import { useRef, useState } from "react";
import { useLoc } from "@/lib/i18n/content";
import { MARQUEE } from "@/lib/redesign/copy/home";
import { useOffscreenClass } from "./shared";

/** The continuous band under the hero; the toggle pauses it, and it pauses itself off-screen. */
export function Marquee() {
  const l = useLoc();
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useOffscreenClass(ref);

  const group = (hidden: boolean) => (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {MARQUEE.items.map((item, i) => (
        <span className="marquee__item" key={i}>
          {l(item)}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`marquee${paused ? " is-paused" : ""}`}
      role="region"
      aria-label={l(MARQUEE.label)}
      ref={ref}
    >
      <div className="marquee__inner">
        <div className="marquee__viewport">
          <div className="marquee__track">
            {group(false)}
            {group(true)}
          </div>
        </div>
        <button
          className="marquee__toggle"
          type="button"
          aria-pressed={paused}
          aria-label={l(paused ? MARQUEE.play : MARQUEE.pause)}
          onClick={() => setPaused((p) => !p)}
        >
          <svg className="i-pause" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <svg className="i-play" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.2v9.6L12.5 8z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
}
