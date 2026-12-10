"use client";

import { useRef, type CSSProperties } from "react";
import { mediaUrl } from "@/lib/api";
import { useLoc } from "@/lib/i18n/content";
import { useSiteContent } from "@/lib/siteContent";
import { TEAM } from "@/lib/redesign/copy/home";
import { SnapDots, useCarousel } from "./shared";
import { faceColors, initials } from "./team-faces";
import styles from "./home.module.css";

/** #echipa — the admin's team as a scroll-snap carousel (swipe on phones, buttons on desktop). */
export function Team() {
  const l = useLoc();
  const { team } = useSiteContent();
  const trackRef = useRef<HTMLUListElement>(null);
  const { atStart, atEnd, prev, next } = useCarousel(trackRef);
  if (team.length === 0) return null;

  const btn = (dir: "prev" | "next") => (
    <button
      className="btn btn--secondary btn--icon"
      type="button"
      aria-label={l(dir === "prev" ? TEAM.prev : TEAM.next)}
      onClick={dir === "prev" ? prev : next}
      disabled={dir === "prev" ? atStart : atEnd}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path
          d={dir === "prev" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );

  return (
    <section className="section band band--paper2" id="echipa" aria-labelledby="tm-title">
      <div className="wrap carousel">
        <div className="works__head reveal">
          <h2 className="h2" id="tm-title" style={{ maxWidth: "16ch" }}>
            {l(TEAM.title)}
          </h2>
          <div className="carousel__btns">
            {btn("prev")}
            {btn("next")}
          </div>
        </div>
        <ul className="carousel__track reveal reveal-d1" aria-label={l(TEAM.list)} ref={trackRef}>
          {team.map((m, i) => {
            const c = faceColors(i);
            const photo = mediaUrl(m.photo);
            return (
              <li className="person" key={m.id}>
                <div className="monogram" style={{ "--c1": c.c1, "--c2": c.c2 } as CSSProperties} aria-hidden="true">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin photo (bundled or uploaded), decorative next to the name
                    <img className={styles.photo} src={photo} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <span>{initials(m.name)}</span>
                  )}
                </div>
                <span className="person__name">{m.name}</span>
                <span className="person__role">{l(m.role)}</span>
              </li>
            );
          })}
        </ul>
        <SnapDots trackRef={trackRef} count={team.length} />
      </div>
    </section>
  );
}
