"use client";

import { FileText, Folder } from "lucide-react";
import { useLoc } from "@/lib/i18n/content";
import { CROWE_COPY } from "@/lib/intern/copy/crowe-portal";
import styles from "./Modules.module.css";

/**
 * "Un portal. Toată firma." — the six module cards, each with its own small HTML mock-up
 * (tables, tree, chat) as drawn in the design. The figures are sample data and stay as drawn.
 * On a phone the design keeps only the first card (Clienți).
 */
const M = CROWE_COPY.modules;

export default function Modules() {
  const l = useLoc();

  const clients = [
    { name: "Vinăria Codru", hours: "6,5 h", fill: 66, contract: M.clients.subscription, row: "ok" },
    { name: "Nistru Pack", hours: "2,0 h", fill: 24, contract: M.clients.project, row: "" },
    { name: "Medilux Clinic", hours: "11,2 / 12 h", fill: 100, contract: M.clients.subscription, row: "over" },
    { name: "BlueRiver Soft", hours: "0,8 h", fill: 8, contract: M.clients.hourly, row: "" },
  ] as const;

  const fin = [
    { k: "A", name: "Vinăria Codru", rate: "500 €", hours: "12,50", diff: "6,25", hi: false },
    { k: "B", name: "Nistru Pack", rate: "250 €", hours: "5,00", diff: "1,75", hi: true },
    { k: "C", name: "Medilux Clinic", rate: "650 €", hours: "15,00", diff: "14,10", hi: false },
    { k: "D", name: "BlueRiver Soft", rate: "450 €", hours: "10,00", diff: "2,40", hi: true },
  ];

  const sales = [
    { name: "Vinăria Codru", price: "18.000,00", real: "6,50", contract: "12,00", group: true },
    { name: "Vinăria Codru S.R.L.", price: "18.000,00", real: "6,50", contract: "12,00", group: false },
    { name: "Delta Construct", price: "32.500,00", real: "9,25", contract: "15,00", group: true },
    { name: "Delta Construct S.R.L.", price: "32.500,00", real: "9,25", contract: "15,00", group: false },
  ];

  const R = M.myReport;
  const days = R.days.map((d, i) => ({ label: d, n: 7 + i, on: i === 3 }));
  const timeRows = [
    { client: "Vinăria Codru", cat: l(R.consulting), from: "09:00", to: "10:30", time: "1 h 30" },
    { client: "Medilux Clinic", cat: l(R.gdprReport), from: "11:00", to: "13:15", time: "2 h 15" },
    { client: l(R.internal), cat: l(R.teamMeeting), from: "14:00", to: "14:45", time: `45 ${l(R.min)}` },
  ];

  const B = M.library;

  return (
    <div className={styles.grid}>
      {/* Clienți */}
      <article className={styles.card}>
        <h3 className={styles.h3}>{l(M.clients.title)}</h3>
        <p className={styles.p}>{l(M.clients.text)}</p>
        <table className={`${styles.table} ${styles.clients}`}>
          <thead>
            <tr>
              <th>{l(M.clients.company)}</th>
              <th>{l(M.clients.hours)}</th>
              <th>{l(M.clients.contract)}</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.name} className={c.row === "ok" ? styles.rowOk : c.row === "over" ? styles.rowOver : undefined}>
                <th scope="row">{c.name}</th>
                <td>
                  <span className={styles.hours}>
                    {c.hours}
                    <span className={styles.track} aria-hidden="true">
                      <span className={c.row === "over" ? styles.fillOver : styles.fill} style={{ width: `${c.fill}%` }} />
                    </span>
                  </span>
                </td>
                <td className={styles.muted}>{l(c.contract)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      {/* Fin Model */}
      <article className={`${styles.card} ${styles.desktopOnly}`}>
        <h3 className={styles.h3}>{l(M.finModel.title)}</h3>
        <p className={styles.p}>{l(M.finModel.text)}</p>
        <table className={`${styles.table} ${styles.fin}`}>
          <thead>
            <tr>
              <th aria-hidden="true" />
              <th>{l(M.finModel.client)}</th>
              <th>{l(M.finModel.rate)}</th>
              <th>{l(M.finModel.hours)}</th>
              <th>{l(M.finModel.diff)}</th>
            </tr>
          </thead>
          <tbody>
            {fin.map((r) => (
              <tr key={r.k} className={r.hi ? styles.finHi : undefined}>
                <td className={styles.finKey}>{r.k}</td>
                <th scope="row">{r.name}</th>
                <td className={styles.rate}>{r.rate}</td>
                <td className={styles.num}>{r.hours}</td>
                <td className={styles.diff}>{r.diff}</td>
              </tr>
            ))}
            <tr className={styles.finTotal}>
              <td className={styles.finKey} />
              <th scope="row">{l(M.finModel.total)}</th>
              <td className={styles.num}>1 850 €</td>
              <td className={styles.num}>42,50</td>
              <td className={styles.num}>24,50</td>
            </tr>
          </tbody>
        </table>
      </article>

      {/* Rapoarte de vânzări */}
      <article className={`${styles.card} ${styles.desktopOnly}`}>
        <h3 className={styles.h3}>{l(M.sales.title)}</h3>
        <p className={styles.p}>{l(M.sales.text)}</p>
        <table className={`${styles.table} ${styles.dark} ${styles.sales}`}>
          <thead>
            <tr>
              <th>{l(M.sales.client)}</th>
              <th>{l(M.sales.price)}</th>
              <th>{l(M.sales.realHours)}</th>
              <th>{l(M.sales.contractHours)}</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((r) => (
              <tr key={r.name} className={r.group ? styles.salesGroup : styles.salesSub}>
                <th scope="row">{r.name}</th>
                <td>{r.price}</td>
                <td>{r.real}</td>
                <td>{r.contract}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      {/* Raportul meu */}
      <article className={`${styles.card} ${styles.desktopOnly}`}>
        <h3 className={styles.h3}>{l(R.title)}</h3>
        <p className={styles.p}>{l(R.text)}</p>
        <ul className={styles.days}>
          {days.map((d) => (
            <li key={d.n} className={d.on ? styles.dayOn : undefined}>
              <small>{l(d.label)}</small>
              {d.n}
            </li>
          ))}
        </ul>
        <table className={`${styles.table} ${styles.dark} ${styles.time}`}>
          <thead>
            <tr>
              <th>{l(R.client)}</th>
              <th>{l(R.category)}</th>
              <th>{l(R.start)}</th>
              <th>{l(R.end)}</th>
              <th>{l(R.time)}</th>
            </tr>
          </thead>
          <tbody>
            {timeRows.map((r) => (
              <tr key={r.from}>
                <th scope="row">{r.client}</th>
                <td className={styles.muted}>{r.cat}</td>
                <td className={styles.mono}>{r.from}</td>
                <td className={styles.mono}>{r.to}</td>
                <td className={styles.strong}>{r.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>

      {/* Bibliotecă */}
      <article className={`${styles.card} ${styles.desktopOnly}`}>
        <h3 className={styles.h3}>{l(B.title)}</h3>
        <div className={styles.library}>
          <ul className={styles.tree}>
            <li>
              <Folder size={13} strokeWidth={1.8} /> {l(B.root)}
            </li>
            <li className={styles.lv1}>
              <Folder size={13} strokeWidth={1.8} /> {l(B.timesheets)}
            </li>
            <li className={styles.lv2}>
              <Folder size={13} strokeWidth={1.8} /> {l(B.lawyers)}
            </li>
            <li className={styles.lv1}>
              <Folder size={13} strokeWidth={1.8} /> {l(B.meetings)}
            </li>
            <li className={styles.lv2}>
              <Folder size={13} strokeWidth={1.8} /> 2026
            </li>
            <li className={styles.lv1}>
              <Folder size={13} strokeWidth={1.8} /> {l(B.mine)}
            </li>
          </ul>
          <ul className={styles.tiles}>
            <li>
              <FileText size={8} strokeWidth={2} /> {l(B.contracts)}
            </li>
            <li>
              <FileText size={8} strokeWidth={2} /> {l(B.gdprReports)}
            </li>
            <li>
              <FileText size={8} strokeWidth={2} /> {l(B.minutes)}
            </li>
            <li>
              <Folder size={12} strokeWidth={1.8} /> {l(B.templates)}
            </li>
          </ul>
        </div>
      </article>

      {/* Asistent AI (RAG) */}
      <article className={`${styles.card} ${styles.ai} ${styles.desktopOnly}`}>
        <h3 className={styles.h3}>{l(M.ai.title)}</h3>
        <p className={styles.p}>{l(M.ai.text)}</p>
        <div className={styles.chat}>
          <p className={styles.q}>{l(M.ai.question)}</p>
          <p className={styles.a}>{l(M.ai.answer)}</p>
        </div>
      </article>
    </div>
  );
}
