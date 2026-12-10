"use client";

import { useEffect, useRef } from "react";
import { useLoc } from "@/lib/i18n/content";
import { STAGE_COPY } from "@/lib/redesign/copy/services";
import { StageFrame } from "./StageFrame";
import { prefersReducedMotion } from "./runtime";

/** [accent, light accent, text on the sample hero] — the palettes the board cycles through. */
const PALETTES: [string, string, string][] = [
  ["#d99a17", "#ffe08a", "#111318"],
  ["#d4600a", "#ffad5c", "#111318"],
  ["#0b5e40", "#3fbf8a", "#ffffff"],
  ["#1f4fd6", "#6f9bff", "#ffffff"],
  ["#c4152a", "#ff6b78", "#ffffff"],
];
const hexLabel = (i: number) => `${PALETTES[i][0].toUpperCase()} · ${PALETTES[i][1].toUpperCase()}`;

/** Brand & UI: a design-system board assembles itself, then its palette keeps rotating. */
export function BoardStage({ label }: { label: string }) {
  const l = useLoc();
  const c = STAGE_COPY.board;
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sc = sceneRef.current;
    const board = sc?.querySelector<HTMLElement>(".board");
    if (!sc || !board) return;
    const sws = Array.from(sc.querySelectorAll<HTMLElement>(".sw i"));
    const hex = sc.querySelector<HTMLElement>(".sw-hex");
    const hero = sc.querySelector<HTMLElement>(".scr-hero");
    let cur = 0;
    const set = (i: number) => {
      cur = i;
      board.style.setProperty("--demo", PALETTES[i][0]);
      board.style.setProperty("--demo-2", PALETTES[i][1]);
      if (hero) hero.style.color = PALETTES[i][2];
      sws.forEach((s, k) => s.classList.toggle("is-on", k === i));
      if (hex) hex.textContent = hexLabel(i);
    };
    set(0);
    if (prefersReducedMotion()) {
      board.classList.add("is-built");
      return;
    }
    let timer = 0;
    let visible = false;
    const sync = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) {
        timer = window.setInterval(() => set((cur + 1) % PALETTES.length), 2600);
      }
    };
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? false;
          if (visible) board.classList.add("is-built");
          sync();
        },
        { threshold: 0.25 },
      );
      io.observe(sc);
    } else {
      visible = true;
      board.classList.add("is-built");
      sync();
    }
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(timer);
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <StageFrame kind="board" label={label} sceneRef={sceneRef}>
      <div className="board">
        <div className="tile t-type">
          <span className="lbl">{l(c.type)}</span>
          <div className="aa">Aa</div>
          <div className="scale">
            <span>
              <b style={{ fontSize: 17 }}>{l(c.heading)}</b>
              <em>Inter Tight 650</em>
            </span>
            <span>
              <b style={{ fontSize: 13, fontFamily: "var(--f-text)", fontWeight: 500, letterSpacing: 0 }}>
                {l(c.body)}
              </b>
              <em>Inter 400</em>
            </span>
          </div>
        </div>
        <div className="tile t-color">
          <span className="lbl">{l(c.colors)}</span>
          <div className="sw">
            {PALETTES.map(([a, b], k) => (
              <i key={k} style={{ background: `linear-gradient(150deg,${b},${a})` }} />
            ))}
          </div>
          <div className="sw-hex">{hexLabel(0)}</div>
        </div>
        <div className="tile t-comp">
          <span className="lbl">{l(c.components)}</span>
          <div className="comp-row">
            <span className="comp-btn">{l(c.primary)}</span>
            <span className="comp-btn comp-btn--s">{l(c.secondary)}</span>
          </div>
          <div className="comp-row" style={{ marginTop: 10 }}>
            <span className="comp-tog" />
            <span className="comp-chip">{l(c.active)}</span>
            <span className="comp-chip">{l(c.fresh)}</span>
          </div>
        </div>
        <div className="tile t-radius">
          <span className="lbl">{l(c.radius)}</span>
          <div className="rad">
            <span>
              <i style={{ borderRadius: 6 }} />8
            </span>
            <span>
              <i style={{ borderRadius: 12 }} />
              16
            </span>
            <span>
              <i style={{ borderRadius: 18 }} />
              28
            </span>
            <span>
              <i style={{ borderRadius: "50%" }} />
              pill
            </span>
          </div>
        </div>
        <div className="tile t-screen">
          <div className="scr-top">
            <span>
              {l(c.brand)}
              <i />
            </span>
            <span>
              <b />
              <b />
            </span>
          </div>
          <div className="scr-hero">
            <b>{l(c.hero)}</b>
          </div>
          <div className="scr-body">
            <i />
            <i />
            <i />
          </div>
          <div className="scr-cta">{l(c.start)}</div>
        </div>
        <span className="board-tag" style={{ left: 208, top: -10 }}>
          48 / 0.98
        </span>
        <span className="board-tag" style={{ left: 430, top: 466 }}>
          radius 16
        </span>
      </div>
    </StageFrame>
  );
}
