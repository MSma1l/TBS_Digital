"use client";

import { forwardRef, useRef, type CSSProperties, type PointerEvent } from "react";
import type { PfProject } from "./model";
import { FINE_QUERY, REDUCE_QUERY, matches } from "./useMedia";

type Props = {
  p: PfProject;
  newTab: string;
  hidden: boolean;
  /** Column span on the 6-column grid; the wide / solo classes are set by the grid. */
  span: number;
};

/** The project's link line (`.pcard__link`), shared with the featured viewer. */
export function ProjectLink({ p, newTab }: { p: PfProject; newTab: string }) {
  if (!p.href) return null;
  return (
    <a className="pcard__link" href={p.href} target="_blank" rel="noopener noreferrer">
      {p.host} <span aria-hidden="true">↗</span>
      <span className="sr-only">{newTab}</span>
    </a>
  );
}

/** Browser or phone mock with the project's screenshot (`.browser` / `.phone`, site.css). */
export function ProjectShot({ p, lazy }: { p: PfProject; lazy?: boolean }) {
  const img = p.img ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={p.phone ? "crop-iq" : undefined}
      src={p.img}
      width={p.w}
      height={p.h}
      alt={p.alt}
      loading={lazy ? "lazy" : undefined}
      decoding={lazy ? "async" : undefined}
    />
  ) : null;
  if (p.phone) {
    return (
      <div className="phone">
        <span className="phone__island" />
        <div className="phone__screen">{img}</div>
      </div>
    );
  }
  return (
    <div className={`browser${p.dark ? " browser--dark" : ""}`}>
      <div className="browser__bar">
        <span className="browser__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="browser__url">{p.urlLabel}</span>
      </div>
      <div className="browser__view">{img}</div>
    </div>
  );
}

export function ProjectMeta({ p }: { p: PfProject }) {
  return (
    <div className="pcard__meta">
      <span className="tag">
        <span className="dot" />
        {p.type}
      </span>
      <span className={`pstatus pstatus--${p.status}`}>{p.statusLabel}</span>
    </div>
  );
}

/**
 * One card of the "Toate proiectele" grid (prototype `article.pcard`). The className never
 * changes after the first render — the global reveal observer adds `is-in` to it, and the grid
 * toggles `pcard--wide` / `pcard--solo` / `is-enter` imperatively, as pages.js does.
 */
export const ProjectCard = forwardRef<HTMLElement, Props>(function ProjectCard(
  { p, newTab, hidden, span },
  ref,
) {
  const raf = useRef(0);
  const style = {
    "--p-bg": p.bg,
    "--p-fg": p.fg,
    "--p-accent": p.accent,
    "--span": span,
  } as CSSProperties;

  /* site.js "tilt": a subtle pointer tilt on fine pointers, off under reduced motion. */
  function onMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || !matches(FINE_QUERY) || matches(REDUCE_QUERY)) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3.5).toFixed(2)}deg) translateY(-2px)`;
    });
  }
  function onLeave(e: PointerEvent<HTMLElement>) {
    cancelAnimationFrame(raf.current);
    if (e.pointerType === "mouse") e.currentTarget.style.transform = "";
  }

  return (
    <article
      ref={ref}
      className="card card--project pcard reveal"
      data-tilt=""
      data-card={p.id}
      hidden={hidden}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="pcard__text">
        <ProjectMeta p={p} />
        <h3 className="pcard__name">{p.name}</h3>
        {p.desc ? <p className="pcard__desc">{p.desc}</p> : null}
        <ProjectLink p={p} newTab={newTab} />
      </div>
      <div className="pcard__shot">
        <ProjectShot p={p} lazy />
      </div>
    </article>
  );
});
