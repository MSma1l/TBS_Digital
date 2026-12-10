"use client";

import { Shield, TriangleAlert, WifiOff } from "lucide-react";
import { useLoc } from "@/lib/i18n/content";
import { SOFT_SECURITY_COPY as C } from "@/lib/intern/copy/soft-security";
import styles from "./FeatureCards.module.css";

/**
 * A decorative QR code for the label mockup: the three finder squares plus a fixed scatter of
 * modules (it encodes nothing — the label is sample UI, like the rest of the design's data).
 */
const QR_SIZE = 25;
const QR_BITS =
  "1101001110100101101011011001011100110100101101110010011010010110110100111010001011010" +
  "0101101101011001101001011010011101001011010010110110100101100110100111010010110101101" +
  "1010010110011010010111010010110100101101101001011001101001110100101101011011001011100" +
  "110100101101110010011010010110110100111010001011010010110110101100110100101101001110";

/** A finder square plus its one-module quiet border. */
function inFinderZone(x: number, y: number) {
  const n = QR_SIZE - 8;
  return (x < 8 && y < 8) || (x >= n && y < 8) || (x < 8 && y >= n);
}

function QrCode() {
  const cells: string[] = [];
  const finder = (ox: number, oy: number) =>
    `M${ox} ${oy}h7v7h-7z M${ox + 1} ${oy + 1}v5h5v-5z M${ox + 2} ${oy + 2}h3v3h-3z`;
  let k = 0;
  for (let y = 0; y < QR_SIZE; y += 1) {
    for (let x = 0; x < QR_SIZE; x += 1) {
      if (inFinderZone(x, y)) continue;
      if (QR_BITS[k++ % QR_BITS.length] === "1") cells.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  return (
    <svg className={styles.qrCode} viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      <path fillRule="evenodd" d={`${finder(0, 0)} ${finder(QR_SIZE - 7, 0)} ${finder(0, QR_SIZE - 7)}`} />
      <path d={cells.join(" ")} />
    </svg>
  );
}

type Cell = { v: string; tone?: "ok" | "warn" | "crit" };
const ROWS: { code: string; cells: Cell[]; update: "three" | "many" | "one" | "zero"; av: boolean; stale?: boolean }[] = [
  { code: "WS-K01", cells: [{ v: "5%" }, { v: "42%" }, { v: "38%" }], av: true, update: "three" },
  { code: "NB-V07", cells: [{ v: "9%" }, { v: "71%" }, { v: "54%" }], av: false, update: "many", stale: true },
  { code: "WS-K02", cells: [{ v: "2%" }, { v: "55%" }, { v: "88%", tone: "warn" }], av: true, update: "one" },
  { code: "SRV-01", cells: [{ v: "21%" }, { v: "63%" }, { v: "47%" }], av: true, update: "zero" },
];

const ALERT_ICONS = { critical: Shield, warning: TriangleAlert, offline: WifiOff } as const;

/** "Tot parcul IT" — the three feature cards, each with its live-HTML illustration. */
export default function FeatureCards() {
  const l = useLoc();
  const f = C.features;
  const m = f.monitoring;

  return (
    <ul className={styles.track}>
      <li className={styles.card}>
        <h3 className={styles.title}>{l(m.title)}</h3>
        <p className={styles.body}>{l(m.body)}</p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{l(m.head.code)}</th>
                <th scope="col">CPU</th>
                <th scope="col">RAM</th>
                <th scope="col">{l(m.head.disk)}</th>
                <th scope="col">AV</th>
                <th scope="col">{l(m.head.update)}</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.code}>
                  <th scope="row">{r.code}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={c.tone === "warn" ? styles.warn : styles.ok}>
                      {c.v}
                    </td>
                  ))}
                  <td className={r.av ? styles.ok : styles.critCell}>
                    <span aria-hidden="true">{r.av ? "✓" : "✕"}</span>
                    <span className={styles.srOnly}>{l(r.av ? m.ok : m.off)}</span>
                  </td>
                  <td className={r.stale ? styles.critCell : styles.ok}>{l(m.days[r.update])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </li>

      <li className={styles.card}>
        <h3 className={styles.title}>{l(f.qr.title)}</h3>
        <p className={styles.body}>{l(f.qr.body)}</p>
        <div className={styles.labelStage}>
          <div className={styles.label}>
            <QrCode />
            <div className={styles.labelText}>
              <b>NB-V07</b>
              <span>{l(f.qr.place)}</span>
              <span>{f.qr.model}</span>
            </div>
          </div>
        </div>
      </li>

      <li className={styles.card}>
        <h3 className={styles.title}>{l(f.alerts.title)}</h3>
        <p className={styles.body}>{l(f.alerts.body)}</p>
        <ul className={styles.alerts}>
          {f.alerts.items.map((a) => {
            const Icon = ALERT_ICONS[a.tone];
            return (
              <li key={a.tone} className={`${styles.alert} ${styles[a.tone]}`}>
                <Icon className={styles.alertIcon} aria-hidden="true" />
                <span className={styles.alertText}>
                  <b>{l(a.title)}</b>
                  <span>{l(a.where)}</span>
                </span>
                <span className={styles.alertWhen}>{l(a.when)}</span>
              </li>
            );
          })}
        </ul>
      </li>
    </ul>
  );
}
