"use client";

import { useRef } from "react";
import { useLoc } from "@/lib/i18n/content";
import { PROBLEMS } from "@/lib/redesign/copy/home";
import { SnapDots } from "./shared";

/** "Ce pierzi…" — three problem cards with their mini illustrations (a snap row on phones). */
export function Problems() {
  const l = useLoc();
  const trackRef = useRef<HTMLDivElement>(null);
  const { search, budget, chat, cards } = PROBLEMS;

  const visuals = [
    <div className="mini" key="search">
      <div className="mini-search">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span>{l(search.query)}</span>
      </div>
      <div className="mini-res">
        <div className="is-hot">
          <b>{l(search.other)}</b>
          <i style={{ width: 60 }} />
          <em>{l(search.callNow)}</em>
        </div>
        <div>
          <b>{l(search.other)}</b>
          <i style={{ width: 84 }} />
        </div>
        <div className="is-you">
          <b>{l(search.you)}</b>
          <i style={{ width: 40 }} />
          <em>?</em>
        </div>
      </div>
    </div>,
    <div className="mini mini-budget" key="budget">
      <div className="mini-budget__bar">
        <span style={{ flex: 2, background: "var(--line-2)" }} />
        <span style={{ flex: 6, background: "color-mix(in oklab,var(--ink) 75%,transparent)" }} />
        <span style={{ flex: 0.4, background: "var(--brand)" }} />
      </div>
      <div className="mini-budget__legend">
        <span>{l(budget.design)}</span>
        <span>{l(budget.dev)}</span>
        <span>{l(budget.validation)}</span>
      </div>
      <div className="mini-budget__note">
        <span className="dot" />
        {l(budget.note)}
      </div>
    </div>,
    <div className="mini mini-chat" key="chat">
      <div>{l(chat.question)}</div>
      <div>{l(chat.question)}</div>
      <div>{l(chat.question)}</div>
      <div className="mini-chat__me">{l(chat.me)}</div>
    </div>,
  ];

  return (
    <section className="section" aria-labelledby="pb-title">
      <div className="wrap">
        <div className="section-head reveal">
          <h2 className="h2" id="pb-title">
            {l(PROBLEMS.title)}
          </h2>
        </div>
        <div className="problems" ref={trackRef}>
          {cards.map((card, i) => (
            <article className={`card problem reveal${i ? ` reveal-d${i}` : ""}`} key={i}>
              <div className="problem__visual" aria-hidden="true">
                {visuals[i]}
              </div>
              <div className="problem__body">
                <h3 className="h3">{l(card.title)}</h3>
                <p>{l(card.text)}</p>
              </div>
            </article>
          ))}
        </div>
        <SnapDots trackRef={trackRef} count={cards.length} />
      </div>
    </section>
  );
}
