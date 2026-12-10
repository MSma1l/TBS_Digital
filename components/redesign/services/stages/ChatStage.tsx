"use client";

import { useEffect, useRef } from "react";
import { useLoc } from "@/lib/i18n/content";
import { STAGE_COPY } from "@/lib/redesign/copy/services";
import { StageFrame } from "./StageFrame";
import { press, runLoop } from "./runtime";

const SERVICE_DOTS = [
  { bg: "linear-gradient(160deg,#3a3f4b,#0d0f13)" },
  { bg: "linear-gradient(160deg,#ffad5c,#d4600a)", svc: "shop" },
  { bg: "linear-gradient(160deg,#3fbf8a,#0b5e40)" },
  { bg: "linear-gradient(160deg,#6f9bff,#1f4fd6)" },
];

/** Asistenți IA: a Telegram-style bot receives a form request and qualifies it with buttons. */
export function ChatStage({ label }: { label: string }) {
  const l = useLoc();
  const c = STAGE_COPY.chat;
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sc = sceneRef.current;
    if (!sc) return;
    const msgs = Array.from(sc.querySelectorAll<HTMLElement>(".msg"));
    const picks = Array.from(sc.querySelectorAll<HTMLElement>("[data-pick]"));
    const src = sc.querySelector<HTMLElement>('[data-src="site"]');
    const svc = sc.querySelector<HTMLElement>('[data-svc="shop"]');
    if (!src || !svc) return;
    const pickEl = (name: string) => sc.querySelector<HTMLElement>(`[data-pick="${name}"]`);
    const show = (i: number) => {
      const m = msgs[i];
      if (!m) return;
      m.hidden = false;
      m.getBoundingClientRect();
      m.classList.add("is-in");
    };
    const pick = (name: string) => {
      const b = pickEl(name);
      press(b, 240);
      window.setTimeout(() => b?.classList.add("is-pick"), 160);
    };
    const reset = () => {
      msgs.forEach((m) => {
        m.classList.remove("is-in");
        m.hidden = true;
      });
      picks.forEach((p) => p.classList.remove("is-pick", "is-press"));
      src.classList.remove("is-live");
      svc.classList.remove("is-pick");
    };
    return runLoop(sc, {
      reset,
      final: () => {
        msgs.forEach((m) => {
          m.hidden = false;
          m.classList.add("is-in");
        });
        pickEl("shop")?.classList.add("is-pick");
        pickEl("today")?.classList.add("is-pick");
        src.classList.add("is-live");
        svc.classList.add("is-pick");
      },
      steps: [
        [
          500,
          () => {
            src.classList.add("is-live");
            show(0);
          },
        ],
        [1200, () => show(1)],
        [1500, () => pick("shop")],
        [700, () => show(2)],
        [1400, () => pick("today")],
        [
          700,
          () => {
            show(3);
            svc.classList.add("is-pick");
          },
        ],
      ],
      tail: 3800,
    });
  }, []);

  return (
    <StageFrame kind="chat" label={label} sceneRef={sceneRef} sceneClassName="chat">
      <div className="card-f chat-src">
        <span className="lbl">{l(c.channels)}</span>
        {c.channelList.map((ch, k) => (
          <div key={k} data-src={k === 0 ? "site" : undefined}>
            {l(ch)}
          </div>
        ))}
      </div>
      <div className="chat-win">
        <div className="chat-head">
          <span className="av" />
          <div>
            <b>{l(c.botName)}</b>
            <small>{l(c.bot)}</small>
          </div>
        </div>
        <div className="chat-body">
          <div className="msg" hidden>
            <div className="bub">
              <b>{l(c.newRequest)}</b>
              <q>{l(c.quote)}</q>
              <span className="t">{l(c.when)}</span>
            </div>
          </div>
          <div className="msg" hidden>
            <div className="bub">
              {l(c.proposedBefore)}
              <b>{l(c.proposedService)}</b>
              {l(c.proposedAfter)}
            </div>
            <div className="kb">
              <span data-pick="shop">{l(c.proposedService)}</span>
              <span data-pick="other">{l(c.otherService)}</span>
            </div>
          </div>
          <div className="msg" hidden>
            <div className="bub">{l(c.replyWhen)}</div>
            <div className="kb">
              <span data-pick="today">{l(c.today)}</span>
              <span data-pick="week">{l(c.tomorrow)}</span>
            </div>
          </div>
          <div className="msg" hidden>
            <div className="bub sum">
              <b>{l(c.qualified)}</b>
              <div>
                <span>{l(c.service)}</span>
                <span>{l(c.proposedService)}</span>
              </div>
              <div>
                <span>{l(c.reply)}</span>
                <span>{l(c.today)}</span>
              </div>
              <div>
                <span>{l(c.status)}</span>
                <span className="ok">{l(c.sent)}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="chat-input">
          {l(c.input)}
          <i />
        </div>
      </div>
      <div className="card-f chat-svc">
        <span className="lbl">{l(c.byService)}</span>
        {c.services.map((name, k) => (
          <div key={k} data-svc={SERVICE_DOTS[k].svc}>
            <i style={{ background: SERVICE_DOTS[k].bg }} />
            {l(name)}
          </div>
        ))}
      </div>
    </StageFrame>
  );
}
