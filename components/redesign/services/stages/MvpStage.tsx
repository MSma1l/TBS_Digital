"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useLoc } from "@/lib/i18n/content";
import { STAGE_COPY } from "@/lib/redesign/copy/services";
import { StageFrame } from "./StageFrame";
import { runLoop } from "./runtime";

const v = (n: string) => ({ "--v": n }) as CSSProperties;
const face = (c1: string, c2: string) => ({ "--c1": c1, "--c2": c2 }) as CSSProperties;

/** Produs digital: sketch → prototype → first version, then the first users' feedback chip. */
export function MvpStage({ label }: { label: string }) {
  const l = useLoc();
  const c = STAGE_COPY.mvp;
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sc = sceneRef.current;
    if (!sc) return;
    const layers = Array.from(sc.querySelectorAll<HTMLElement>(".mvp-layer"));
    const stops = Array.from(sc.querySelectorAll<HTMLElement>(".mvp-track > span"));
    const track = sc.querySelector<HTMLElement>(".mvp-track");
    const fb = sc.querySelector<HTMLElement>(".mvp-fb");
    if (!track || !fb) return;
    const go = (i: number) => {
      layers.forEach((el, k) => el.classList.toggle("is-on", k === i));
      stops.forEach((el, k) => el.classList.toggle("is-on", k <= i));
      track.style.setProperty("--p", (i / 2).toFixed(2));
    };
    return runLoop(sc, {
      reset: () => {
        go(0);
        fb.classList.remove("is-on");
      },
      final: () => {
        go(2);
        fb.classList.add("is-on");
      },
      steps: [
        [2600, () => go(1)],
        [2600, () => go(2)],
        [900, () => fb.classList.add("is-on")],
      ],
      tail: 3400,
    });
  }, []);

  return (
    <StageFrame kind="mvp" label={label} sceneRef={sceneRef}>
      <div className="mvp-browser">
        <div className="browser">
          <div className="browser__bar">
            <span className="browser__dots">
              <i />
              <i />
              <i />
            </span>
            <span className="browser__url">{l(c.url)}</span>
          </div>
          <div className="browser__view">
            <div className="mvp-layer mvp-sketch is-on">
              <svg className="sk-d" viewBox="0 0 520 316" aria-hidden="true">
                <path className="pen" d="M22 26 C60 24 120 27 150 25" />
                <path className="pen" d="M380 22 l18 0 M410 22 l18 0 M440 22 l40 1" />
                <path className="pen pen-d" d="M24 56 L170 55 L172 300 L22 302 Z" />
                <path className="pen" d="M40 78 l100 1 M40 100 l80 0 M40 122 l92 1" />
                <path className="pen" d="M196 58 C260 56 420 57 496 58 L497 150 L195 152 Z" />
                <path className="pen" d="M196 58 L497 150 M497 58 L195 152" />
                <path className="pen" d="M198 176 l150 1 M198 196 l210 0 M198 216 l170 1" />
                <path
                  className="pen"
                  d="M200 248 C230 244 300 246 318 248 C324 262 322 276 316 284 C290 288 226 288 202 285 C196 272 196 258 200 248 Z"
                />
                <path className="note-l" d="M352 268 C372 270 386 262 398 250" />
                <text className="note" x="404" y="250">
                  {l(c.noteButton)}
                </text>
                <path className="note-l" d="M120 150 C140 160 150 170 160 172" />
                <text className="note" x="44" y="146">
                  {l(c.noteMenu)}
                </text>
                <text className="note" x="330" y="112">
                  {l(c.noteImage)}
                </text>
              </svg>
              <svg className="sk-m" viewBox="0 0 260 200" aria-hidden="true">
                <path className="pen" d="M14 18 C40 16 70 19 92 17" />
                <path className="pen" d="M222 12 h20 M222 18 h20 M222 24 h20" />
                <path className="note-l" d="M196 20 C206 21 212 19 217 18" />
                <text className="note" x="158" y="24">
                  {l(c.noteMenu)}
                </text>
                <path className="pen" d="M14 38 C80 36 180 37 246 38 L247 104 L13 106 Z" />
                <path className="pen" d="M14 38 L246 104 M246 38 L14 104" />
                <text className="note" x="168" y="96">
                  {l(c.noteImage)}
                </text>
                <path className="pen" d="M14 124 l150 1 M14 140 l200 0 M14 156 l120 1" />
                <path
                  className="pen"
                  d="M16 172 C46 168 110 170 128 172 C132 180 131 188 126 192 C100 195 40 195 18 193 C13 186 13 178 16 172 Z"
                />
                <path className="note-l" d="M134 186 C146 186 152 180 156 172" />
                <text className="note" x="150" y="164">
                  {l(c.noteButton)}
                </text>
              </svg>
            </div>
            <div className="mvp-layer mvp-proto">
              <div style={{ display: "grid", gap: 10, alignContent: "start" }}>
                <i style={{ height: 18, width: "70%" }} />
                <i style={{ height: 12 }} />
                <i style={{ height: 12, width: "80%" }} />
                <i style={{ height: 12, width: "90%" }} />
                <i style={{ height: 12, width: "60%" }} />
              </div>
              <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
                <i style={{ height: 30, width: "55%" }} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
                  <i style={{ height: 64 }} />
                  <i style={{ height: 64 }} />
                  <i style={{ height: 64 }} />
                </div>
                <i style={{ height: 96 }} />
                <i style={{ height: 32, width: 120, borderRadius: 999, background: "#c9c6bd" }} />
              </div>
            </div>
            <div className="mvp-layer mvp-v1">
              <div className="v1-side">
                <div className="v1-logo">
                  {l(c.logo)}
                  <i>.</i>
                </div>
                {c.nav.map((item, k) => (
                  <span key={k} className={k === 0 ? "on" : undefined}>
                    {l(item)}
                  </span>
                ))}
              </div>
              <div className="v1-main">
                <div className="v1-head">
                  <b>{l(c.head)}</b>
                  <span>{l(c.add)}</span>
                </div>
                <div className="v1-tiles">
                  {c.tiles.map((tile, k) => (
                    <div key={k}>
                      {l(tile)}
                      <i style={v([".35", ".6", ".85"][k])} />
                    </div>
                  ))}
                </div>
                <div className="v1-rows">
                  {c.rows.map((row, k) => (
                    <div key={k}>
                      {l(row.text)}
                      <em>{l(row.tag)}</em>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mvp-fb">
        <span>
          <i style={face("#5b86f5", "#1d43b3")} />
          <i style={face("#3fbf8a", "#0b5e40")} />
          <i style={face("#f08a3c", "#b0430a")} />
        </span>
        {l(c.feedback)}
      </div>
      <div className="mvp-track">
        {c.track.map((stop, k) => (
          <span key={k} className={k === 0 ? "is-on" : undefined}>
            {l(stop.title)}
            <small>{l(stop.sub)}</small>
          </span>
        ))}
      </div>
    </StageFrame>
  );
}
