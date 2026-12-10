/**
 * Decorative glyphs of the service pages (prototype servicii/*.html): the offer cards' icons
 * and the "Toate serviciile" back arrow. Server-safe, no hooks.
 */
import type { ReactElement } from "react";
import type { OfferGlyph } from "@/lib/redesign/copy/services";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.7 } as const;
const R = { ...S, strokeLinecap: "round" } as const;
const J = { ...S, strokeLinejoin: "round" } as const;
const RJ = { ...S, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const GLYPHS: Record<OfferGlyph, ReactElement> = {
  idea: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" {...J} />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" {...S} />
      <circle cx="12" cy="12" r="4" {...S} />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </>
  ),
  next: (
    <>
      <path d="M4 17c3-6 7-9 14-10" {...R} />
      <path d="M14 4.5 18.5 7 16 11.5" {...RJ} />
      <circle cx="4.5" cy="17" r="1.6" fill="currentColor" />
    </>
  ),
  card: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2.5" {...S} strokeWidth={1.8} />
      <path d="M3.5 10h17M7 14.5h3" {...R} strokeWidth={1.8} />
    </>
  ),
  box: (
    <>
      <path d="M4 8 12 4l8 4v8l-8 4-8-4z" {...J} />
      <path d="M4 8l8 4 8-4M12 12v8" {...J} />
    </>
  ),
  chart: (
    <>
      <path d="M4 20h16" {...R} />
      <path d="M7 16v-5M12 16V7M17 16v-8" {...R} strokeWidth={2.2} />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" {...S} />
      <path d="m15 15 4.5 4.5" {...R} />
      <path d="M8 10.5h5" {...R} />
    </>
  ),
  plug: <path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5" {...RJ} />,
  flow: (
    <>
      <rect x="3.5" y="4" width="7" height="6" rx="1.8" {...S} />
      <rect x="13.5" y="14" width="7" height="6" rx="1.8" {...S} />
      <path d="M7 10v3.5a2 2 0 0 0 2 2h4.5" {...R} />
    </>
  ),
  chat: (
    <>
      <path
        d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"
        {...J}
      />
      <path d="M8.5 9.5h7M8.5 12.5h4" {...R} />
    </>
  ),
  filter: <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" {...J} />,
  send: (
    <>
      <path d="M20.5 3.5 3.5 10.6l6.4 2.5 2.5 6.4z" {...J} />
      <path d="m9.9 13.1 4.6-4.6" {...R} />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" {...S} />
      <path d="m15.5 8.5-2 5-5 2 2-5z" {...J} />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="2" {...S} />
      <rect x="13" y="4" width="7" height="7" rx="3.5" {...S} />
      <rect x="4" y="13" width="7" height="7" rx="2" {...S} />
      <path d="M13 16.5h7M16.5 13v7" {...R} />
    </>
  ),
  spark: (
    <>
      <path
        d="M12 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z"
        {...J}
      />
      <path d="M18.5 16.5v4M16.5 18.5h4" {...R} strokeWidth={1.5} />
    </>
  ),
};

export function OfferGlyphIcon({ glyph }: { glyph: OfferGlyph }) {
  return (
    <span className="offer__glyph">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {GLYPHS[glyph]}
      </svg>
    </span>
  );
}

export function BackArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M13 8H3.5M7.5 4l-4 4 4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
