"use client";

import { useMemo, useState } from "react";
import { dailyRotation } from "@/lib/review/daily";
import { restoreMoment, type SavedMoment } from "@/lib/review/saved";
import ReplayMoment from "./ReplayMoment";

export default function DailyReview({ items }: { items: SavedMoment[] }) {
  // Mounted after the authenticated collection loads. Keep a challenge stable across midnight.
  const [today] = useState(() => new Date());
  const rotation = useMemo(() => dailyRotation(items, today), [items, today]);
  const [index, setIndex] = useState(0);
  const item = rotation[index];
  const moment = useMemo(() => item && restoreMoment(item), [item]);
  const [reviewed, setReviewed] = useState<Set<number>>(() => new Set());
  if (!moment) return null;
  return <section aria-label="Révision du jour" className="my-3 rounded-xl bg-slate-900 p-3">
    <h3 className="font-bold text-teal-200">Nox · Révision du jour</h3>
    <p className="mt-1 text-slate-300">Une position de tes parties, sans points. {rotation.length > 1 && "La sélection change chaque jour."}</p>
    <div aria-live="polite" className="mt-2">
      <strong>{moment.side} · Coup {moment.number}</strong> · {new Date(item.savedAt).toLocaleDateString("fr-FR")}
      {reviewed.has(index) && <p className="text-teal-200">Coup retrouvé pendant cette session.</p>}
    </div>
    <ReplayMoment key={index} moment={moment} label={reviewed.has(index) ? "Réessayer" : "Réviser avec Nox"}
      onVerified={() => setReviewed(previous => new Set(previous).add(index))} />
    {rotation.length > 1 && <button type="button" className="min-h-11 w-full font-semibold text-teal-200 underline focus-visible:outline-2"
      onClick={() => setIndex(i => (i + 1) % rotation.length)}>
      Autre position · {index + 1}/{rotation.length}
    </button>}
  </section>;
}
