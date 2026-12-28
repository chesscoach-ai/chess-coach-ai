"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { ReviewIdentity } from "@/components/Analysis/AnalysisAccess";
import { limit, restoreMoment, sameMoment, type SavedMoment } from "@/lib/review/saved";
import DailyReview from "./DailyReview";
import ReplayMoment from "./ReplayMoment";

type Candidate = Pick<SavedMoment, "fen" | "played" | "solution"> & { gameId: string; proof: string };
const button = "min-h-11 rounded-xl bg-slate-800 px-3 font-semibold text-slate-100 focus-visible:outline-2 focus-visible:outline-teal-300";
const endpoint = "/api/nox/moments";

export default function SavedMoments({ candidate }: { candidate?: Candidate }) {
  const identity = useContext(ReviewIdentity);
  if (!identity || process.env.NODE_ENV !== "development") return null;
  const [authenticated, scope] = JSON.parse(identity);
  return authenticated && scope ? <Collection key={identity} scope={scope} candidate={candidate} /> : null;
}

function Collection({ scope, candidate }: { scope: string; candidate?: Candidate }) {
  const [items, setItems] = useState<SavedMoment[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error" | "disabled">("loading");
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState<number | "all" | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    const updates = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("nox:moments") : null;
    channel.current = updates;
    function refresh() {
      pending.current?.abort();
      const controller = new AbortController();
      pending.current = controller;
      setState("loading");
      setItems([]);
      setConfirm(null);
      setMessage("");
      fetch(endpoint, { cache: "no-store", headers: { "X-Nox-Scope": scope }, signal: controller.signal })
        .then(async response => {
          if (controller.signal.aborted) return;
          if (response.status === 404) return setState("disabled");
          if (!response.ok) throw new Error();
          const data = await response.json();
          if (!controller.signal.aborted) { setItems(data); setState("ready"); }
        }).catch(() => { if (!controller.signal.aborted) setState("error"); });
    }
    const timer = setTimeout(refresh, 0);
    if (updates) updates.onmessage = refresh;
    window.addEventListener("nox:reset", refresh);
    return () => {
      clearTimeout(timer);
      pending.current?.abort();
      updates?.close();
      window.removeEventListener("nox:reset", refresh);
    };
  }, [scope]);

  async function change(remove?: number | "all") {
    if (state !== "ready") return;
    const controller = new AbortController();
    pending.current = controller;
    setState("loading");
    setConfirm(null);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: remove ? "DELETE" : "POST", cache: "no-store", signal: controller.signal,
        headers: { "Content-Type": "application/json", "X-Nox-Scope": scope },
        body: JSON.stringify(remove ? { remove } : { ...candidate, consent: true }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (controller.signal.aborted) return;
      setItems(data);
      setState("ready");
      setMessage(remove ? "Suppression effectuée." : "Moment gardé. Retrouve-le dans tes moments clés.");
      channel.current?.postMessage("refresh");
    } catch {
      if (!controller.signal.aborted) { setItems([]); setState("error"); }
    }
  }

  if (state === "disabled") return null;
  if (state === "loading") return <p role="status">Vérification des moments…</p>;
  if (state === "error") return <p role="alert">Moments indisponibles. Recharge la page pour vérifier.</p>;
  if (!candidate && !items.length && !message) return null;
  const saved = candidate && items.some(item => sameMoment(item, candidate));
  function deletion(id: number | "all") {
    return confirm === id ? <div className="flex flex-wrap gap-2">
      <button className={button} onClick={() => setConfirm(null)}>Annuler</button>
      <button className={button} onClick={() => void change(id)}>Confirmer la suppression</button>
    </div> : <button className="min-h-11 font-bold text-rose-200 underline" onClick={() => setConfirm(id)}>
      {id === "all" ? "Tout effacer" : "Retirer"}
    </button>;
  }
  return <section className="space-y-2 rounded-2xl border border-teal-900 bg-slate-950 p-4 text-sm text-slate-200" aria-label="Mes moments clés">
    {candidate && !saved && <div>
      <p className="mb-2 leading-5">Garder cette position et les deux coups sur ce serveur local pendant 90 jours ? Tu peux les effacer à tout moment.</p>
      {items.length >= limit ? <p>Retire un moment pour libérer une place.</p>
        : <button className={button + " w-full"} onClick={() => void change()}>Garder ce moment</button>}
    </div>}
    <p role="status">{message || (saved ? "Ce moment est déjà gardé." : "")}</p>
    {!!items.length && <DailyReview items={items} />}
    {!!items.length && <details>
      <summary className="cursor-pointer py-3 font-bold text-teal-200">Mes moments clés · {items.length}/{limit}</summary>
      <p>Exercices guidés sans points. Les positions expirent après 90 jours.</p>
      <ul className="max-h-80 overflow-y-auto">
        {items.map(item => {
          const moment = restoreMoment(item);
          return moment && <li key={item.savedAt} className="border-b border-slate-700 pt-3">
            <strong>{moment.side} · Coup {moment.number}</strong> · {new Date(item.savedAt).toLocaleDateString("fr-FR")}
            <ReplayMoment moment={moment} />
            {deletion(item.savedAt)}
          </li>;
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <a className="py-3 underline" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items))} download="moments-nox.json">Exporter en JSON</a>
        {deletion("all")}
      </div>
    </details>}
  </section>;
}
