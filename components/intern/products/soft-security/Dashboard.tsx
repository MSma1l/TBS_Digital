"use client";

import {
  Activity,
  Bell,
  ChartNoAxesColumn,
  FileText,
  LayoutGrid,
  Monitor,
  Package,
  Shield,
  TriangleAlert,
  WifiOff,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { useLoc } from "@/lib/i18n/content";
import { SOFT_SECURITY_COPY as C } from "@/lib/intern/copy/soft-security";
import styles from "./Dashboard.module.css";

type Tone = "ok" | "warn" | "crit" | "idle";

const NAV_ICONS = [LayoutGrid, Monitor, Bell, Activity, Package, FileText, Wrench, ChartNoAxesColumn, Shield];

function Device({ code, metric, tone = "ok" }: { code: string; metric: string; tone?: Tone }) {
  return (
    <div className={`${styles.device} ${styles[tone]}`}>
      <span className={styles.deviceCode}>
        <span className={styles.dot} />
        {code}
      </span>
      <span className={styles.deviceMetric}>{metric}</span>
      {tone === "warn" ? <TriangleAlert className={styles.deviceFlag} aria-hidden="true" /> : null}
      {tone === "crit" ? <Shield className={styles.deviceFlag} aria-hidden="true" /> : null}
    </div>
  );
}

function Room({ title, meta, critical, children, className = "" }: {
  title: string;
  meta: ReactNode;
  critical?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${styles.room} ${critical ? styles.roomCrit : ""} ${className}`}>
      <p className={styles.roomTitle}>
        <b>{title}</b> {meta}
      </p>
      <div className={styles.devices}>{children}</div>
    </div>
  );
}

/**
 * The product's "Hartă" screen as a live-HTML mockup (sample data from the design). Sized in
 * `em` off a container-relative font size, so it keeps its desktop layout and simply shrinks
 * on a phone, the way the mobile design shows it.
 */
export default function Dashboard() {
  const l = useLoc();
  const d = C.dashboard;
  const stats: { value: string; label: string; tone: string; icon?: ReactNode }[] = [
    // "Dispozitive" and "Avertismente" carry no icon in the design (the longest labels).
    { value: "34", label: l(d.stats.devices), tone: "" },
    { value: "27", label: l(d.stats.online), tone: styles.green, icon: <Activity aria-hidden="true" /> },
    { value: "7", label: l(d.stats.offline), tone: "", icon: <WifiOff aria-hidden="true" /> },
    { value: "3", label: l(d.stats.critical), tone: styles.red, icon: <TriangleAlert aria-hidden="true" /> },
    { value: "5", label: l(d.stats.warnings), tone: styles.gold },
    { value: "9", label: l(d.stats.rooms), tone: "", icon: <LayoutGrid aria-hidden="true" /> },
  ];
  const disk = l(d.disk);

  return (
    <div className={styles.fit}>
      <figure className={styles.dash} role="img" aria-label={l(d.label)}>
        <aside className={styles.side} aria-hidden="true">
          <p className={styles.brand}>
            <span className={styles.brandIcon}>
              <Monitor />
            </span>
            {C.name}
          </p>
          <ul className={styles.nav}>
            {d.nav.map((item, i) => {
              const Icon = NAV_ICONS[i];
              return (
                <li key={item.ro} className={i === 0 ? styles.navActive : undefined}>
                  <Icon className={styles.navIcon} />
                  <span>{l(item)}</span>
                  {i === 2 ? <span className={styles.badge}>5</span> : null}
                </li>
              );
            })}
          </ul>
        </aside>

        <div className={styles.main} aria-hidden="true">
          <div className={styles.top}>
            <span className={styles.search}>{l(d.search)}</span>
            <span className={styles.user}>{l(d.user)}</span>
          </div>

          <p className={styles.h}>{l(d.status)}</p>
          <ul className={styles.stats}>
            {stats.map((s) => (
              <li key={s.value + s.label}>
                <b className={s.tone}>{s.value}</b>
                <span className={styles.statLabel}>
                  {s.icon}
                  <span className={styles.statText}>{s.label}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className={styles.chips}>
            {d.filters.map((f, i) => (
              <span key={f.ro} className={i === 0 ? styles.chipOn : styles.chip}>
                {l(f)}
              </span>
            ))}
          </div>

          <p className={styles.floor}>
            <b>{l(d.floor)}</b> <span>{l(d.floorMeta)}</span>
          </p>

          <div className={styles.rooms}>
            <Room title={l(d.reception)} meta={<span className={styles.muted}>· {l(d.twoDevices)}</span>}>
              <Device code="WS-K01" metric="CPU 6% · 41°" />
              <Device code="WS-K02" metric={`${disk} 88%`} tone="warn" />
            </Room>
            <Room
              critical
              className={styles.roomThree}
              title={l(d.office)}
              meta={
                <>
                  <span className={styles.muted}>· {l(d.threeDevices)} ·</span>{" "}
                  <span className={styles.critText}>{l(d.oneCritical)}</span>
                </>
              }
            >
              <Device code="NB-V07" metric={l(d.avOff)} tone="crit" />
              <Device code="WS-V03" metric="CPU 12% · 46°" />
              <Device code="WS-V04" metric={l(d.twoHoursAgo)} tone="idle" />
            </Room>
            <Room className={styles.roomWide} title={l(d.itRoom)} meta={<span className={styles.muted}>· {l(d.twoDevices)}</span>}>
              <Device code="SRV-01" metric="CPU 21% · 52°" />
              <Device code="NAS-02" metric={`${disk} 61%`} />
            </Room>
          </div>
        </div>
      </figure>
    </div>
  );
}
