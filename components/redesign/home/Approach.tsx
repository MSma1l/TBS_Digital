"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import { ArrowIcon } from "@/components/redesign/icons";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { APPROACH, PRICE_LIST_ORDER } from "@/lib/redesign/copy/home";
import { useProjectTypes } from "./prices";
import { useTilt } from "./shared";
import { faceColors, initials } from "./team-faces";

function TiltCard({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  const ref = useTilt<HTMLElement>();
  return (
    <article className={className} style={style} ref={ref}>
      {children}
    </article>
  );
}

const Q_ICONS = [
  <svg viewBox="0 0 18 18" aria-hidden="true" key="a">
    <path d="M3 14.5 7 9.5l3 2.5 5-6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
  <svg viewBox="0 0 18 18" aria-hidden="true" key="b">
    <path d="M9 2.5v3M9 12.5v3M2.5 9h3M12.5 9h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="9" cy="9" r="2.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>,
  <svg viewBox="0 0 18 18" aria-hidden="true" key="c">
    <path d="M3.5 13.5V8M7.2 13.5V5M10.9 13.5V9.5M14.6 13.5V3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>,
];

/** #despre — the approach bento: idea, budget (live prices), results track, continuity. */
export function Approach() {
  const l = useLoc();
  const { team } = useSiteContent();
  const types = useProjectTypes();
  const priceList = PRICE_LIST_ORDER.map((v) => types.find((t) => t.value === v)).filter(
    (t): t is NonNullable<typeof t> => !!t,
  );
  const faces = team.slice(0, 4);
  const { idea, budget, results, continuity, questions } = APPROACH;

  return (
    <section className="section approach" id="despre" aria-labelledby="ap-title">
      <div className="wrap">
        <div className="section-head reveal">
          <h2 className="h2" id="ap-title">
            {l(APPROACH.title)}
          </h2>
        </div>
        <div className="bento">
          <TiltCard className="card span-7 reveal">
            <span className="approach__label">{l(idea.label)}</span>
            <h3 className="h3">{l(idea.title)}</h3>
            <ul className="q-list">
              {questions.map((q, i) => (
                <li key={i}>
                  {Q_ICONS[i]}
                  {l(q)}
                </li>
              ))}
            </ul>
          </TiltCard>
          <TiltCard className="card card--ink span-5 reveal reveal-d1" style={{ gridRow: "span 2" }}>
            <span className="approach__label">{l(budget.label)}</span>
            <h3 className="h3">{l(budget.title)}</h3>
            <ul className="price-list">
              {priceList.map((t) => (
                <li key={t.value}>
                  <span>{t.label}</span>
                  <span className="price">{t.priceText}</span>
                </li>
              ))}
            </ul>
            <a className="btn btn--light" style={{ marginTop: "auto", justifySelf: "start" }} href="#oferta">
              {l(budget.cta)} <ArrowIcon />
            </a>
          </TiltCard>
          <TiltCard className="card card--tint span-7 reveal">
            <span className="approach__label">{l(results.label)}</span>
            <h3 className="h3">{l(results.title)}</h3>
            <ol className="track">
              {results.track.map((s, i) => (
                <li key={i}>{l(s)}</li>
              ))}
            </ol>
          </TiltCard>
          <TiltCard className="card span-12 reveal approach__wide">
            <div style={{ display: "grid", gap: 12 }}>
              <span className="approach__label">{l(continuity.label)}</span>
              <h3 className="h3">{l(continuity.title)}</h3>
            </div>
            <div className="cont" aria-hidden="true">
              {continuity.stages.map((stage, i) => (
                <Fragment key={i}>
                  <span className="cont__stage">
                    {faces.length > 0 && (
                      <span className="cont__faces">
                        {faces.map((m, k) => {
                          const c = faceColors(k);
                          return (
                            <i key={m.id} style={{ "--c1": c.c1, "--c2": c.c2 } as CSSProperties}>
                              {initials(m.name)}
                            </i>
                          );
                        })}
                      </span>
                    )}
                    {l(stage)}
                  </span>
                  {i < continuity.stages.length - 1 && <span className="cont__arrow" />}
                </Fragment>
              ))}
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
