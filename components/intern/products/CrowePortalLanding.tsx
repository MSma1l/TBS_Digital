"use client";

import {
  ArrowLeft,
  ClipboardList,
  FileText,
  Mail,
  MessageCircle,
  Mic,
  Monitor,
  SquareX,
  Video,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import InternLangSelect from "@/components/intern/InternLangSelect";
import { useLoc, type LocalizedText } from "@/lib/i18n/content";
import { CROWE_COPY as C } from "@/lib/intern/copy/crowe-portal";
import ContactFooter from "./crowe-portal/ContactFooter";
import KanbanBoard from "./crowe-portal/KanbanBoard";
import Modules from "./crowe-portal/Modules";
import { mailto, useLocalePath, useOfficeContacts } from "./crowe-portal/links";
import logo from "@/public/intern/crowe-portal/logo.png";
import styles from "./CrowePortalLanding.module.css";

/**
 * /intern/crowe-portal — the Crowe Portal product landing (design: "Produse", pages 3–4).
 * Header · hero with the task board · modules · daily tools · roles · final CTA · contact +
 * footer. Every mock-up is real HTML (crisp, translatable); only the logo is a raster crop.
 */

const TOOLS: { icon: LucideIcon; label: LocalizedText }[] = [
  { icon: Mail, label: C.tools.mail },
  { icon: Video, label: C.tools.meetings },
  { icon: FileText, label: C.tools.word },
  { icon: SquareX, label: C.tools.excel },
  { icon: Monitor, label: C.tools.powerpoint },
  { icon: ClipboardList, label: C.tools.forms },
  { icon: Mic, label: C.tools.transcription },
  { icon: Mail, label: C.tools.mailbox },
  { icon: MessageCircle, label: C.tools.messaging },
];

type PreviewRole = "lawyer" | "accountant" | "employee" | "client";
const PREVIEW_ROLES: PreviewRole[] = ["lawyer", "accountant", "employee", "client"];

export default function CrowePortalLanding() {
  const l = useLoc();
  const path = useLocalePath();
  const { email } = useOfficeContacts();
  const demoHref = mailto(email, "Demo Crowe Portal");
  const [preview, setPreview] = useState<PreviewRole>("lawyer");
  /** The strip names the role in its short form ("Client", not "Client (doar vizualizare)"). */
  const previewName = (role: PreviewRole) => l(C.roles[role]).replace(/\s*\(.*\)$/, "");

  return (
    <div className={styles.page}>
      <div className={styles.heroBand}>
        <header className={styles.header}>
          <div className={`${styles.wrap} ${styles.headerRow}`}>
            <a href="#top" className={styles.brand}>
              <Image src={logo} alt="" width={34} height={34} className={styles.logo} priority />
              <span>Crowe Portal</span>
            </a>
            <nav className={styles.nav} aria-label={l(C.nav.label)}>
              <a href="#module">{l(C.nav.modules)}</a>
              <a href="#unelte">{l(C.nav.tools)}</a>
              <Link href={path("/intern")} className={styles.back}>
                <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
                {l(C.nav.studio)}
              </Link>
            </nav>
            <div className={styles.headerEnd}>
              <InternLangSelect tone="dark" />
              <a href={demoHref} className={`${styles.btn} ${styles.gold} ${styles.headerCta}`}>
                {l(C.cta.demo)}
              </a>
            </div>
          </div>
        </header>

        <section id="top" className={styles.hero} aria-labelledby="crowe-hero-title">
          <div className={styles.wrap}>
            <h1 id="crowe-hero-title" className={styles.h1}>
              {l(C.hero.title)}
            </h1>
            <div className={styles.heroCtas}>
              <a href={demoHref} className={`${styles.btn} ${styles.gold} ${styles.big}`}>
                {l(C.cta.demo)}
              </a>
              <a href="#module" className={`${styles.btn} ${styles.ghost} ${styles.big}`}>
                {l(C.cta.seeModules)}
              </a>
            </div>
            <div className={styles.board}>
              <KanbanBoard />
            </div>
          </div>
        </section>
      </div>

      <main className={styles.light}>
        <section id="module" className={styles.modules} aria-labelledby="crowe-modules-title">
          <div className={styles.wrap}>
            <h2 id="crowe-modules-title" className={styles.h2}>
              {l(C.modules.title)}
            </h2>
            <p className={styles.lead}>{l(C.modules.lead)}</p>
            <Modules />
          </div>
        </section>

        <section id="unelte" className={styles.tools} aria-labelledby="crowe-tools-title">
          <div className={styles.wrap}>
            <h2 id="crowe-tools-title" className={`${styles.h2} ${styles.center}`}>
              {l(C.toolsSection.title)}
            </h2>
          </div>
          <div className={styles.chipsViewport}>
            <div className={styles.chipsTrack}>
              <ul className={styles.chips}>
                {TOOLS.map(({ icon: Icon, label }) => (
                  <li key={label.ro} className={styles.chip}>
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    {l(label)}
                  </li>
                ))}
              </ul>
              {/* Second copy only feeds the phone marquee loop; hidden from AT and on desktop. */}
              <ul className={`${styles.chips} ${styles.chipsEcho}`} aria-hidden="true">
                {TOOLS.map(({ icon: Icon, label }) => (
                  <li key={label.ro} className={styles.chip}>
                    <Icon size={17} strokeWidth={1.9} />
                    {l(label)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.rolesSection} aria-labelledby="crowe-roles-title">
          <div className={styles.wrap}>
            <div className={styles.roles}>
              <h2 id="crowe-roles-title" className={styles.h2}>
                {l(C.roles.title)}
              </h2>
              <p className={styles.rolesText}>{l(C.roles.text)}</p>
              <p className={styles.previewStrip} aria-live="polite">
                {l(C.roles.previewBefore)} <strong>{previewName(preview)}</strong> {l(C.roles.previewAfter)}
              </p>
              <div className={styles.roleChips} role="group" aria-label={l(C.roles.groupLabel)}>
                <span className={`${styles.role} ${styles.roleAdmin}`}>{l(C.roles.admin)}</span>
                {PREVIEW_ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={`${styles.role} ${preview === role ? styles.roleOn : ""}`}
                    aria-pressed={preview === role}
                    onClick={() => setPreview(role)}
                  >
                    {l(C.roles[role])}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.finalSection} aria-labelledby="crowe-final-title">
          <div className={styles.wrap}>
            <div className={styles.final}>
              <h2 id="crowe-final-title" className={`${styles.h2} ${styles.onDark}`}>
                {l(C.final.title)}
              </h2>
              <a href={demoHref} className={`${styles.btn} ${styles.gold} ${styles.big}`}>
                {l(C.cta.demo)}
              </a>
            </div>
          </div>
        </section>
      </main>

      <ContactFooter tone="dark" />
    </div>
  );
}
