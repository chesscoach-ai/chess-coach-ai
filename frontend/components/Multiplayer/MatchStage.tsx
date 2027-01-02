"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import { expandGame, releaseGame } from "./fullscreen";
import styles from "./MatchStage.module.css";

export function MatchNotice({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? <div className="nox-bubble flex items-center gap-3 rounded-2xl bg-[#151932] px-3 py-2">
    <NoxAvatar size="compact" showState={false} />
    <p role="status" className="flex-1 text-sm font-bold">{message}</p>
    <button type="button" className="size-11 rounded-xl bg-white/10 text-xl" aria-label="Fermer la bulle de Nox" onClick={() => setVisible(false)}>×</button>
  </div> : null;
}

export default function MatchStage({ title, status, message, children }: {
  title: string; status: ReactNode; message?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(true);
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement && expanded) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [expanded]);
  useEffect(() => {
    const dialog = ref.current;
    return () => { if (!dialog?.isConnected) releaseGame(); };
  }, []);
  function reduce() {
    setExpanded(false);
    releaseGame();
  }
  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (expanded) dialog.showModal();
    else dialog.show();
    return () => dialog.close();
  }, [expanded]);

  return <dialog ref={ref} data-inline={!expanded || undefined} aria-label={title} className={styles.stage}
    onCancel={event => { event.preventDefault(); reduce(); }}>
    <div className={styles.inner}>
      <header className="flex min-h-12 items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="world-light text-xs font-bold">{title}</p>
          <p role="status" className="font-black">{status}</p>
        </div>
        <button type="button" aria-label={expanded ? "Quitter le plein écran" : "Plein écran"}
          className="world-trigger min-h-11 shrink-0 rounded-xl px-3 text-sm font-black"
          onClick={() => { if (expanded) reduce(); else { expandGame(); setExpanded(true); } }}>
          {expanded ? "↙ Réduire" : "↗ Plein écran"}
        </button>
      </header>
      <div className={styles.content}>
        {children}
      </div>
      {message && <div className={styles.notice}><MatchNotice key={message} message={message} /></div>}
    </div>
  </dialog>;
}
