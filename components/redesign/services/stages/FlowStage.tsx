"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { loc, type LocalizedText } from "@/lib/i18n/content";
import { STAGE_COPY } from "@/lib/redesign/copy/services";
import { ServiceIcon } from "@/components/redesign/icons";
import { StageFrame } from "./StageFrame";
import { runLoop } from "./runtime";

type NodeName = "form" | "crm" | "erp" | "pay";

/** Desktop (600×520) and compact (280×396) routes of each pulse, as in the prototype. */
const ROUTES_D: Record<NodeName | "panel", string> = {
  form: "M196 72 C236 72 214 217 244 217",
  crm: "M196 362 C236 362 214 217 244 217",
  erp: "M404 72 C364 72 386 217 356 217",
  pay: "M404 362 C364 362 386 217 356 217",
  panel: "M300 273 L300 404",
};
const ROUTES_M: Record<NodeName | "panel", string> = {
  form: "M172 39 C186 39 182 142 196 142",
  crm: "M172 109 C186 109 182 142 196 142",
  erp: "M172 179 C186 179 182 142 196 142",
  pay: "M172 249 C186 249 182 142 196 142",
  panel: "M230 176 L230 290",
};
const PULSES = ["form", "crm", "erp", "pay", "panel"] as const;

const NODE_ICONS: Record<NodeName, ReactNode> = {
  form: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h9l3 3v13H6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 11h6M9 14.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  erp: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 10h16M10 10v10" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  crm: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 19.5c1.2-3.3 3.8-5 7-5s5.8 1.7 7 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  ),
  pay: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="6" width="17" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 10h17M7 14.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
};

/** Node order and position in the desktop canvas (the compact layout is pure CSS). */
const NODES: { name: NodeName; x: number; y: number }[] = [
  { name: "form", x: 24, y: 40 },
  { name: "erp", x: 404, y: 40 },
  { name: "crm", x: 24, y: 330 },
  { name: "pay", x: 404, y: 330 },
];

const PANEL_BARS = ["0.4", "0.55", "0.5", "0.7", "0.62", "0.8", "0.74", "0.92"];

function Pulses({ routes }: { routes: Record<NodeName | "panel", string> }) {
  return (
    <>
      {PULSES.map((name) => [
        <path key={`${name}-h`} className="flow-pulse halo" data-pulse={name} pathLength={100} d={routes[name]} />,
        <path key={name} className="flow-pulse" data-pulse={name} pathLength={100} d={routes[name]} />,
      ])}
    </>
  );
}

/** Automatizare & API: data pulses between the site form, CRM, ERP, payments and the panel. */
export function FlowStage({ label }: { label: string }) {
  const { locale } = useLanguage();
  const c = STAGE_COPY.flow;
  const sceneRef = useRef<HTMLDivElement>(null);
  // The timeline writes a few words into the scene; it reads them in the current language.
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    const sc = sceneRef.current;
    if (!sc) return;
    const t = (v: LocalizedText) => loc(v, localeRef.current);
    const hub = sc.querySelector<HTMLElement>(".flow-hub");
    const bars = Array.from(sc.querySelectorAll<HTMLElement>(".flow-panel .bars i"));
    const ok = sc.querySelector<HTMLElement>(".flow-panel .ok");
    if (!hub || !ok) return;
    const node = (n: NodeName) => sc.querySelector<HTMLElement>(`[data-node="${n}"]`);
    const fire = (name: string, rev = false) => {
      sc.querySelectorAll<SVGPathElement>(`[data-pulse="${name}"]`).forEach((p) => {
        p.classList.remove("run");
        p.classList.toggle("rev", rev);
        p.getBoundingClientRect();
        p.classList.add("run");
      });
    };
    const hit = (n: NodeName) => {
      const el = node(n);
      if (!el) return;
      el.classList.add("is-hit", "is-done");
      const st = el.querySelector<HTMLElement>(".st");
      if (st) st.textContent = t(c.hits[n]);
      window.setTimeout(() => el.classList.remove("is-hit"), 700);
    };
    let lit = 0;
    const reset = () => {
      sc.querySelectorAll<HTMLElement>(".flow-node").forEach((el) => {
        el.classList.remove("is-hit", "is-done");
        const st = el.querySelector<HTMLElement>(".st");
        if (st) st.textContent = st.getAttribute("data-idle") ?? "";
      });
      hub.classList.remove("is-busy");
      bars.forEach((b, i) => b.classList.toggle("on", i < 3));
      lit = 3;
      ok.textContent = t(c.waiting);
    };
    const grow = () => {
      if (lit < bars.length) {
        bars[lit].classList.add("on");
        lit++;
      }
    };
    return runLoop(sc, {
      reset,
      final: () => {
        reset();
        (["form", "crm", "erp", "pay"] as const).forEach(hit);
        bars.forEach((b) => b.classList.add("on"));
        ok.textContent = t(c.synced);
      },
      steps: [
        [
          500,
          () => {
            hit("form");
            fire("form");
            hub.classList.add("is-busy");
          },
        ],
        [900, () => fire("crm", true)],
        [
          850,
          () => {
            hit("crm");
            fire("erp", true);
          },
        ],
        [
          850,
          () => {
            hit("erp");
            grow();
          },
        ],
        [
          700,
          () => {
            hit("pay");
            fire("pay");
          },
        ],
        [900, () => fire("panel")],
        [
          850,
          () => {
            grow();
            grow();
            ok.textContent = t(c.synced);
            hub.classList.remove("is-busy");
          },
        ],
      ],
      tail: 3000,
    });
  }, [c]);

  const idle = loc(c.idle, locale);
  return (
    <StageFrame kind="flow" label={label} sceneRef={sceneRef} sceneClassName="flow">
      <svg className="flow-lines flow-lines--d" viewBox="0 0 600 520" aria-hidden="true">
        {PULSES.map((name) => (
          <path key={name} className="flow-trace" d={ROUTES_D[name]} />
        ))}
        <path className="flow-trace flow-trace--dash" d="M110 104 L110 330" />
        <path className="flow-trace flow-trace--dash" d="M490 104 L490 330" />
        <Pulses routes={ROUTES_D} />
      </svg>
      <svg className="flow-lines flow-lines--m" viewBox="0 0 280 396" aria-hidden="true">
        {PULSES.map((name) => (
          <path key={name} className="flow-trace" d={ROUTES_M[name]} />
        ))}
        <Pulses routes={ROUTES_M} />
      </svg>
      {NODES.map(({ name, x, y }) => (
        <div
          key={name}
          className="flow-node"
          data-node={name}
          style={{ "--x": `${x}px`, "--y": `${y}px` } as CSSProperties}
        >
          <span className="ico">{NODE_ICONS[name]}</span>
          <span className="ttl">{loc(c.nodes[name], locale)}</span>
          <span className="st" data-idle={idle}>
            {idle}
          </span>
        </div>
      ))}
      <div className="flow-hub">
        <span className="flow-hub__ring" />
        <ServiceIcon slug="automatizare-api" />
        <span className="flow-hub__lbl">{loc(c.hub, locale)}</span>
      </div>
      <div className="flow-panel">
        <span className="ttl">{loc(c.panel, locale)}</span>
        <span className="ok">{loc(c.waiting, locale)}</span>
        <div className="bars">
          {PANEL_BARS.map((s, k) => (
            <i key={k} style={{ transform: `scaleY(${s})` }} />
          ))}
        </div>
      </div>
    </StageFrame>
  );
}
