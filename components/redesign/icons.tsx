/**
 * Shared redesign icon set (from the static prototype). Server-safe: no hooks.
 *
 *   <ServiceIcon slug="e-commerce" />            → <span class="app-icon app-icon--orange">…</span>
 *   <ServiceIcon slug="e-commerce" className="x" style={{ "--s": "56px" }} />
 *   <ArrowIcon />                                → <svg class="btn__arrow">…</svg>
 *
 * The squircle look, size (`--s`) and colours live in app/(site)/redesign/site.css (`.app-icon*`).
 */
import type { CSSProperties, ReactElement } from "react";

export const SERVICE_SLUGS = [
  "produs-digital",
  "e-commerce",
  "automatizare-api",
  "asistenti-ia",
  "brand-ui",
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

/** Prototype colour modifier per service (`.app-icon--<tone>`, `.svc--<tone>`). */
export const SERVICE_TONE: Record<ServiceSlug, "ink" | "orange" | "green" | "blue" | "gold"> = {
  "produs-digital": "ink",
  "e-commerce": "orange",
  "automatizare-api": "green",
  "asistenti-ia": "blue",
  "brand-ui": "gold",
};

const GLYPHS: Record<ServiceSlug, ReactElement> = {
  "produs-digital": (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.2 21 8l-9 4.8L3 8z" fill="currentColor" />
      <path d="M4.6 11.4 12 15.3l7.4-3.9L21 12.3l-9 4.8-9-4.8z" fill="currentColor" opacity=".72" />
      <path d="M4.6 15.6 12 19.5l7.4-3.9 1.6.9-9 4.8-9-4.8z" fill="currentColor" opacity=".45" />
    </svg>
  ),
  "e-commerce": (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5.2 8h13.6l-1 11.2a1.6 1.6 0 0 1-1.6 1.5H7.8a1.6 1.6 0 0 1-1.6-1.5z" fill="currentColor" />
      <path
        d="M8.6 9.8V7.2a3.4 3.4 0 0 1 6.8 0v2.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".8"
      />
    </svg>
  ),
  "automatizare-api": (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6.5 7.5 12 12m0 0 5.5-4.5M12 12v6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity=".7"
      />
      <circle cx="6" cy="6.5" r="2.8" fill="currentColor" />
      <circle cx="18" cy="6.5" r="2.8" fill="currentColor" />
      <circle cx="12" cy="18.5" r="2.8" fill="currentColor" />
      <circle cx="12" cy="12" r="1.9" fill="currentColor" opacity=".8" />
    </svg>
  ),
  "asistenti-ia": (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 7.2A3.2 3.2 0 0 1 7.2 4h9.6A3.2 3.2 0 0 1 20 7.2v6.6a3.2 3.2 0 0 1-3.2 3.2H11l-4.4 3.3c-.5.4-1.2 0-1.2-.6V17h.2A3.2 3.2 0 0 1 4 13.8z"
        fill="currentColor"
      />
      <path
        d="M12 6.8c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z"
        fill="#1f4fd6"
        opacity=".85"
      />
    </svg>
  ),
  "brand-ui": (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.8 18 9l-3.4 9.2H9.4L6 9z" fill="currentColor" />
      <circle cx="12" cy="10.6" r="1.7" fill="#ffd769" />
      <path d="M12 3.4v5.6" stroke="#ffd769" strokeWidth="1.2" />
      <rect x="8.6" y="19" width="6.8" height="2.4" rx="1" fill="currentColor" opacity=".7" />
    </svg>
  ),
};

export function isServiceSlug(value: string): value is ServiceSlug {
  return (SERVICE_SLUGS as readonly string[]).includes(value);
}

/** Volumetric app-icon squircle for a service, exactly as in the prototype (decorative). */
export function ServiceIcon({
  slug,
  className,
  style,
}: {
  slug: ServiceSlug;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`app-icon app-icon--${SERVICE_TONE[slug]}${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
    >
      {GLYPHS[slug]}
    </span>
  );
}

/** The prototype's button arrow (`.btn__arrow`), decorative. */
export function ArrowIcon({ className = "btn__arrow" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3 8h9.5M8.5 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small caret used by the header dropdown triggers. */
export function CaretIcon() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Right chevron used by the mobile-menu company links. */
export function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M6 3.5 10.5 8 6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg className="i-sun" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg className="i-moon" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M16.6 12.4A7 7 0 0 1 7.6 3.4a7 7 0 1 0 9 9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
