"use client";

import { useLoc } from "@/lib/i18n/content";
import { ATELIER_COPY } from "@/lib/intern/copy/atelier";
import {
  ArrowUpIcon,
  BranchIcon,
  CaretIcon,
  ChatIcon,
  FileIcon,
  FolderIcon,
  GlobeIcon,
  LayersIcon,
  LockIcon,
  MonitorIcon,
  PlusIcon,
} from "./icons";
import styles from "./AtelierWindow.module.css";

const W = ATELIER_COPY.window;

/**
 * The Atelier app window of the hero — real HTML, not a screenshot: a macOS-style frame with
 * the sidebar (projects, conversations), the agent chat with its tool calls, the composer and
 * the project panel (files, git, skills). It is a picture of the app, so it is one labelled
 * image to assistive tech and nothing in it is focusable.
 *
 * Every size is in `em` and the frame's font-size follows its container width, so the whole
 * window scales as one piece — on a phone it is the same three-column window, smaller.
 */
export default function AtelierWindow() {
  const l = useLoc();
  return (
    <div className={styles.frame}>
      <div className={styles.window} role="img" aria-label={l(W.label)}>
        <div className={styles.titlebar} aria-hidden="true">
          <span className={styles.dot} data-c="r" />
          <span className={styles.dot} data-c="y" />
          <span className={styles.dot} data-c="g" />
        </div>

        <div className={styles.body} aria-hidden="true">
          {/* ---- sidebar ---- */}
          <aside className={styles.sidebar}>
            <div className={styles.sideBrand}>
              <LayersIcon className={styles.brandIcon} />
              <span className={styles.brandName}>atelier</span>
              <span className={styles.local}>{l(W.local)}</span>
            </div>
            <div className={styles.openBtn}>
              <PlusIcon className={styles.icon} />
              {l(W.openProject)}
            </div>

            <p className={styles.label}>{l(W.projects)}</p>
            <ul className={styles.list}>
              {W.projectNames.map((name, i) => (
                <li key={name} className={i === 0 ? styles.active : undefined}>
                  <FolderIcon className={styles.icon} />
                  <span>{name}</span>
                  {i === 0 ? <span className={styles.liveDot} /> : null}
                </li>
              ))}
            </ul>

            <p className={styles.label}>{l(W.conversations)}</p>
            <ul className={styles.list}>
              {W.conversationNames.map((name, i) => (
                <li key={name.ro} className={i === 0 ? styles.active : undefined}>
                  <ChatIcon className={styles.icon} />
                  <span>{l(name)}</span>
                </li>
              ))}
            </ul>

            <div className={styles.sideFoot}>
              <MonitorIcon className={`${styles.icon} ${styles.green}`} />
              {l(W.footer)}
            </div>
          </aside>

          {/* ---- chat ---- */}
          <section className={styles.main}>
            <div className={styles.topbar}>
              <FolderIcon className={styles.icon} />
              <strong>spicul-auriu</strong>
              <span className={styles.crumbSep}>›</span>
              <span className={styles.crumb}>{l(W.conversationNames[0])}</span>
              <span className={styles.topActions}>
                <span>
                  <LockIcon className={styles.iconSm} />
                  {l(W.permissions)}
                </span>
                <span>
                  <MonitorIcon className={styles.iconSm} />
                  {l(W.pcAccess)}
                </span>
                <span>
                  <GlobeIcon className={styles.iconSm} />
                  {l(W.browser)}
                </span>
              </span>
            </div>

            <div className={styles.chat}>
              <p className={styles.user}>{l(W.userMessage)}</p>

              <AgentHead time="14:02" meta={l(W.agentMeta)} />
              <p className={styles.text}>
                {l(W.msg1.before)}
                <code>index.html</code>, <code>style.css</code>
                {l(W.msg1.and)}
                <code>menu.json</code>
                {l(W.msg1.after)}
              </p>
              <p className={styles.tool}>↳ write_files</p>
              <p className={styles.result}>{l(W.result1)}</p>

              <AgentHead time="14:03" meta={l(W.agentMeta)} />
              <p className={styles.text}>{l(W.msg2)}</p>
              <p className={styles.tool}>↳ run_command</p>
              <p className={styles.result}>{l(W.result2)}</p>

              <AgentHead time="14:04" meta={l(W.agentMeta)} />
              <p className={styles.text}>{l(W.msg3)}</p>
            </div>

            <div className={styles.composer}>
              <p className={styles.placeholder}>{l(W.composer)}</p>
              <div className={styles.composerRow}>
                <span className={styles.account}>
                  {l(W.account)}
                  <CaretIcon className={styles.caret} />
                </span>
                <span className={styles.model}>
                  {l(W.defaultModel)}
                  <CaretIcon className={styles.caret} />
                </span>
                <span className={styles.mode}>
                  <span className={styles.checkbox} />
                  {l(W.agentMode)}
                </span>
                <span className={styles.send}>
                  <ArrowUpIcon className={styles.iconSm} />
                </span>
              </div>
            </div>
          </section>

          {/* ---- project panel ---- */}
          <aside className={styles.panel}>
            <p className={styles.label}>{l(W.project)}</p>
            <div className={styles.tabs}>
              <span className={styles.tabOn}>{l(W.files)}</span>
              <span>{l(W.preview)}</span>
            </div>
            <ul className={styles.files}>
              {W.fileNames.map((f) => (
                <li key={f}>
                  <FileIcon className={styles.iconSm} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className={styles.panelBlock}>
              <p className={styles.label}>
                <BranchIcon className={styles.iconSm} />
                {l(W.git)}
              </p>
              <p className={styles.mono}>{l(W.gitStatus)}</p>
              <p className={styles.mono}>
                <span className={styles.plus}>+214</span> <span className={styles.minus}>-0</span>
              </p>
            </div>
            <div className={styles.panelBlock}>
              <p className={styles.label}>{l(W.skills)}</p>
              <p className={styles.skills}>{l(W.skillsText)}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function AgentHead({ time, meta }: { time: string; meta: string }) {
  const l = useLoc();
  return (
    <div className={styles.agentHead}>
      <LayersIcon className={`${styles.iconSm} ${styles.green}`} />
      <strong>{l(W.agentName)}</strong>
      <span className={styles.meta}>{meta}</span>
      <span className={styles.time}>{time}</span>
    </div>
  );
}
