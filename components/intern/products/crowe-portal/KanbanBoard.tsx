"use client";

import { ClipboardList, FileText, Mail, MessageSquare, Monitor, Paperclip, SquareX, Video } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLoc } from "@/lib/i18n/content";
import { CROWE_COPY } from "@/lib/intern/copy/crowe-portal";
import styles from "./KanbanBoard.module.css";

/**
 * The "Sarcini · GDPR" board of the hero — real HTML, drawn at the design's own width
 * (BOARD_W) and zoomed to fit its container, so it keeps the design's proportions at every
 * width (on a phone it is the same board, scaled down, as in the mobile design).
 */
const BOARD_W = 784;
const C = CROWE_COPY.board;

type Tone = "plain" | "cream" | "teal" | "sky" | "lilac";
type Card = { id: string; person: string; company: string; owner: string; tone: Tone; canClose?: boolean };

const COLUMNS: { key: keyof typeof C.columns; color: string; cards: Card[] }[] = [
  {
    key: "backlog",
    color: "gray",
    cards: [{ id: "P1-301-12-G", person: "Victor Ciobanu", company: "IT — AgroNord", owner: "Elena Rusu", tone: "plain" }],
  },
  {
    key: "inProgress",
    color: "amber",
    cards: [
      { id: "P1-312-12-J", person: "Irina Moraru", company: "„Vinăria Codru” S.R.L.", owner: "Sergiu Popa", tone: "cream" },
      { id: "P1-315-12-J", person: "Irina Moraru", company: "„Nistru Pack” S.R.L.", owner: "Elena Rusu", tone: "teal" },
      { id: "P1-318-12-G", person: "Ana Lungu", company: "Medilux Clinic — GDPR", owner: "Sergiu Popa", tone: "cream" },
    ],
  },
  {
    key: "review",
    color: "blue",
    cards: [{ id: "P1-309-12-G", person: "Victor Ciobanu", company: "BlueRiver Soft — GDPR", owner: "Elena Rusu", tone: "sky" }],
  },
  {
    key: "sent",
    color: "violet",
    cards: [
      { id: "P1-298-11-G", person: "Ana Lungu", company: "Orhei Fresh — GDPR", owner: "Sergiu Popa", tone: "lilac", canClose: true },
      { id: "P1-301-11-J", person: "Irina Moraru", company: "„Delta Construct” S.R.L.", owner: "Elena Rusu", tone: "cream", canClose: true },
    ],
  },
];

/** Column counters as drawn (the design counts 4 "în lucru" over 3 visible cards). */
const COUNTS: Record<keyof typeof C.columns, number> = { backlog: 1, inProgress: 4, review: 1, sent: 3 };

export default function KanbanBoard() {
  const l = useLoc();
  const fitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = fitRef.current;
    if (!fit) return;
    const apply = () => fit.style.setProperty("--board-zoom", String(fit.clientWidth / BOARD_W));
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(fit);
    return () => ro.disconnect();
  }, []);

  const T = CROWE_COPY.tools;
  const tools = [
    { icon: Mail, label: T.mail },
    { icon: Video, label: T.meetings },
    { icon: FileText, label: T.word },
    { icon: SquareX, label: T.excel },
    { icon: Monitor, label: T.powerpoint },
    { icon: ClipboardList, label: T.forms },
  ];

  return (
    <div ref={fitRef} className={styles.fit} role="img" aria-label={l(C.label)}>
      <div className={styles.board} aria-hidden="true">
        <div className={styles.topbar}>
          <span className={styles.tm}>{l(C.taskManager)}</span>
          <span className={styles.toolLinks}>
            {tools.map(({ icon: Icon, label }) => (
              <span key={label.ro}>
                <Icon size={10} strokeWidth={1.8} />
                {l(label)}
              </span>
            ))}
          </span>
        </div>

        <div className={styles.body}>
          <div className={styles.titleRow}>
            <strong className={styles.title}>{l(C.title)}</strong>
            <span className={styles.tab}>{l(C.tabs.legal)} 7</span>
            <span className={styles.tab}>{l(C.tabs.consulting)} 4</span>
            <span className={`${styles.tab} ${styles.tabOn}`}>
              {l(C.tabs.gdpr)} <b>9</b>
            </span>
            <span className={styles.tab}>{l(C.tabs.accounting)} 5</span>
            <span className={styles.newBtn}>{l(C.newProject)}</span>
          </div>

          <div className={styles.columns}>
            {COLUMNS.map((col) => (
              <div key={col.key} className={`${styles.col} ${styles[col.color]}`}>
                <div className={styles.colHead}>
                  <i className={styles.dot} />
                  {l(C.columns[col.key])}
                  <span className={styles.count}>{COUNTS[col.key]}</span>
                </div>
                {col.cards.map((card) => (
                  <div key={card.id} className={`${styles.card} ${styles[card.tone]}`}>
                    <div className={styles.cardId}>
                      <code>{card.id}</code> · {l(C.project)}
                    </div>
                    <div className={styles.prioRow}>
                      <span className={styles.prio}>{l(C.priority)}</span>
                    </div>
                    <div className={styles.person}>{card.person}</div>
                    <div className={styles.company}>{card.company}</div>
                    <div className={styles.meta}>
                      <Paperclip size={9} strokeWidth={1.8} /> 1 <MessageSquare size={9} strokeWidth={1.8} /> 2
                    </div>
                    {card.canClose ? <div className={styles.canClose}>{l(C.canClose)}</div> : null}
                    <div className={styles.owner}>
                      <i />
                      {card.owner}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
