"use client";

import { createContext, useEffect, useState, type ReactNode } from "react";

export const ReviewIdentity = createContext<string | null>(null);

// The same no-store check as the Academy covers the entire analysis surface,
// including advice already rendered before a game started in another tab.
export default function AnalysisAccess({ children, training = false }: { children: ReactNode; training?: boolean }) {
  const [status, setStatus] = useState<"checking" | "ready" | "blocked" | "changed" | "offline">("checking");
  const [scope, setScope] = useState<string | null>(null);
  const [masked, setMasked] = useState(false);
  useEffect(() => {
    let identity: string | undefined;
    let pending: AbortController | undefined;
    let changed = false;
    async function check() {
      if (document.hidden || pending || changed) return;
      const controller = new AbortController();
      pending = controller;
      const timeout = setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch("/api/academy/access", { cache: "no-store", signal: controller.signal });
        const access = await response.json();
        if (pending !== controller) return;
        if (response.status === 409) return setStatus("blocked");
        if (!response.ok || access.allowed !== true) return setStatus("offline");
        const current = JSON.stringify([access.authenticated, access.scope]);
        identity ??= current;
        setScope(current);
        changed = current !== identity;
        setMasked(false);
        setStatus(changed ? "changed" : "ready");
      } catch {
        if (pending === controller) setStatus("offline");
      } finally {
        clearTimeout(timeout);
        if (pending === controller) pending = undefined;
      }
    }
    function visibility() {
      if (!document.hidden) return void check();
      pending?.abort();
      pending = undefined;
      setMasked(true);
    }
    function pause() {
      pending?.abort();
      pending = undefined;
      if (!changed) setStatus("blocked");
    }
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("nox:competitive") : null;
    if (channel) channel.onmessage = pause;
    const timer = setInterval(check, 3000);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("focus", check);
    void check();
    return () => {
      pending?.abort();
      pending = undefined;
      channel?.close();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("focus", check);
    };
  }, []);
  const paused = training && status === "offline" && scope !== null;
  if (status === "ready" || paused) return <ReviewIdentity.Provider value={masked || paused ? null : scope}>
    {paused && <p role="status">Entraînement en pause. Nouvelle vérification automatique…</p>}
    <div hidden={masked || paused}>{children}</div>
  </ReviewIdentity.Provider>;
  return <section role="status" className="rounded-xl border border-slate-700 bg-gray-900 p-4 text-slate-100">
    {status === "checking" && "Vérification de l’accès…"}
    {status === "blocked" && (training ? "Entraînement interrompu pendant ta partie en ligne." : "Analyse en pause pendant la partie en ligne.")}
    {status === "offline" && "Vérification indisponible. Nouvelle tentative automatique."}
    {status === "changed" && <button className="min-h-12 underline" onClick={() => window.location.reload()}>Compte modifié · Recharger la page</button>}
  </section>;
}
