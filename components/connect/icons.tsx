/* Line icons of /feedback and /contacts, in the mockup's shapes. Decorative: always aria-hidden. */

const line = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export function ArrowRight({ size = 18 }: { size?: number }) {
  return (
    <svg {...line} width={size} height={size}>
      <path d="M4 12h16M13.5 5.5 20 12l-6.5 6.5" />
    </svg>
  );
}

export function ArrowUpRight({ size = 18 }: { size?: number }) {
  return (
    <svg {...line} width={size} height={size}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg {...line} width={32} height={32}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...line} width={28} height={28} strokeWidth={2.4}>
      <path d="m5.5 12.5 4 4 9-9.5" />
    </svg>
  );
}

/** One star; colours come from the parent's `fill` / `stroke` (components/connect/Stars.module.css). */
export function StarShape({ size, strokeWidth }: { size: number; strokeWidth: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m12 2 3.09 6.26 6.91 1.01-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
    </svg>
  );
}
