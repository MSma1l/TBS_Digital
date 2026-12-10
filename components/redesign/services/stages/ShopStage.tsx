"use client";

import { useEffect, useRef } from "react";
import { useLoc } from "@/lib/i18n/content";
import { STAGE_COPY } from "@/lib/redesign/copy/services";
import { StageFrame } from "./StageFrame";
import { press, runLoop } from "./runtime";

const BARS = [".42", ".6", ".36", ".7", ".52", ".8"];

/** E-commerce: a three-step checkout (Ofertă → Plată → Acces); the order lands in the admin. */
export function ShopStage({ label }: { label: string }) {
  const l = useLoc();
  const c = STAGE_COPY.shop;
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sc = sceneRef.current;
    if (!sc) return;
    const panes = Array.from(sc.querySelectorAll<HTMLElement>(".shop-pane"));
    const labels = Array.from(sc.querySelectorAll<HTMLElement>(".shop-steps > span"));
    const bar = sc.querySelector<HTMLElement>(".shop-steps i b");
    const buy = sc.querySelector<HTMLElement>('[data-btn="buy"]');
    const pay = sc.querySelector<HTMLElement>('[data-btn="pay"]');
    const order = sc.querySelector<HTMLElement>(".shop-order");
    const chart = sc.querySelector<HTMLElement>(".shop-chart");
    if (!bar || !pay || !order || !chart) return;
    const go = (i: number) => {
      panes.forEach((p, k) => {
        p.classList.toggle("is-on", k === i);
        p.classList.toggle("is-past", k < i);
        p.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      labels.forEach((el, k) => el.classList.toggle("is-on", k <= i));
      bar.style.transform = `scaleX(${((i + 1) / 3).toFixed(4)})`;
    };
    return runLoop(sc, {
      reset: () => {
        go(0);
        pay.classList.remove("is-busy");
        order.classList.remove("is-on");
        chart.classList.remove("is-up");
      },
      final: () => {
        go(2);
        order.classList.add("is-on");
        chart.classList.add("is-up");
      },
      steps: [
        [1900, () => press(buy, 300)],
        [380, () => go(1)],
        [
          1700,
          () => {
            press(pay, 300);
            pay.classList.add("is-busy");
          },
        ],
        [
          1100,
          () => {
            pay.classList.remove("is-busy");
            go(2);
          },
        ],
        [
          500,
          () => {
            order.classList.add("is-on");
            chart.classList.add("is-up");
          },
        ],
      ],
      tail: 3400,
    });
  }, []);

  return (
    <StageFrame kind="shop" label={label} sceneRef={sceneRef} sceneClassName="shop">
      <div className="card-f shop-products">
        <span className="lbl">{l(c.products)}</span>
        {c.productList.map((p, k) => (
          <div key={k} className="row-p">
            <i />
            {l(p)}
          </div>
        ))}
      </div>
      <div className="card-f shop-chart">
        <span className="lbl">{l(c.sales)}</span>
        <div className="shop-bars">
          {BARS.map((s, k) => (
            <i key={k} style={{ transform: `scaleY(${s})` }} />
          ))}
          <i />
        </div>
      </div>
      <div className="phone">
        <span className="phone__island" />
        <div className="phone__screen">
          <div className="shop-ui">
            <div className="shop-steps">
              {c.steps.map((s, k) => (
                <span key={k} className={k === 0 ? "is-on" : undefined}>
                  {l(s)}
                </span>
              ))}
              <i>
                <b />
              </i>
            </div>
            <div className="shop-panes">
              <div className="shop-pane is-on">
                <div className="shop-art">
                  <div className="shop-doc">
                    <i />
                    <i />
                    <i />
                    <i />
                    <em>PDF</em>
                  </div>
                </div>
                <div>
                  <div className="shop-name">{l(c.productName)}</div>
                  <div className="shop-meta">{l(c.productMeta)}</div>
                </div>
                <ul className="shop-list">
                  {c.features.map((f, k) => (
                    <li key={k}>{l(f)}</li>
                  ))}
                </ul>
                <div className="shop-btn" data-btn="buy">
                  <span>{l(c.buy)}</span>
                </div>
              </div>
              <div className="shop-pane">
                <div className="shop-h">{l(c.payTitle)}</div>
                <div className="shop-methods">
                  {c.methods.map((m, k) => (
                    <div key={k} className={k === 0 ? "is-sel" : undefined}>
                      {l(m)}
                    </div>
                  ))}
                </div>
                <div className="shop-card">
                  <span>•••• 4821</span>
                  <span>12/28</span>
                </div>
                <div className="shop-btn" data-btn="pay">
                  <span>{l(c.pay)}</span>
                  <i className="shop-spin" />
                </div>
              </div>
              <div className="shop-pane">
                <div className="shop-ok">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="m5.5 12.5 4 4 9-9.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="shop-center">
                  <div className="shop-h">{l(c.paidTitle)}</div>
                  <div className="shop-meta">{l(c.paidMeta)}</div>
                </div>
                <div className="shop-btn">
                  <span>{l(c.download)}</span>
                </div>
                <div className="shop-btn shop-btn--o">
                  <span>{l(c.openAccount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="card-f shop-order">
        <span className="lbl">{l(c.admin)}</span>
        <span className="ttl">{l(c.newOrder)}</span>
        <span className="lbl">{l(c.orderMeta)}</span>
      </div>
    </StageFrame>
  );
}
