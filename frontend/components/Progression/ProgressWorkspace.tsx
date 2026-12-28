"use client";

import DailyCoachMission from "@/components/Coach/DailyCoachMission";
import type { CurrentUser } from "@/components/Layout/ProductWorkspace";
import NoxNotebook from "@/components/Nox/NoxNotebook";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import ActivityStreak from "@/components/Statistics/ActivityStreak";
import PlayerStatistics from "@/components/Statistics/PlayerStatistics";
import { useNoxMemory } from "@/hooks/useNoxMemory";
import { useNoxProgression } from "@/hooks/useNoxProgression";
import { getNoxRankVisual } from "@/lib/nox/rankAssets";
import type { NoxRankId } from "@/lib/nox/progressionTypes";
import Link from "next/link";

export default function ProgressWorkspace({ currentUser, onOpenExercises }: { currentUser: CurrentUser | null; onOpenExercises: () => void }) {
  const memory = useNoxMemory();
  const progression = useNoxProgression();
  const rank = progression.progression;
  const asset = getNoxRankVisual(rank?.rank);
  const mastery = Object.values(memory.memory?.profile.mastery ?? {});
  const mastered = mastery.filter((item) => item?.status === "mastered").length;
  const improving = mastery.filter((item) => item?.status === "improving").length;

  return (
    <div id="progression-workspace" className="mx-auto max-w-5xl scroll-mt-20 space-y-4 sm:space-y-6">
      <header className="flex items-center gap-3 px-1">
        <NoxAvatar rank={rank?.rank} rankLabel={rank?.rankLabel} size="compact" />
        <div><p className="text-xs font-black uppercase tracking-[0.16em] text-violet-300">Progresser</p><h1 className="text-2xl font-black text-white">Ta prochaine étape avec Nox</h1><p className="mt-1 text-sm text-gray-400">Une mission utile maintenant, le reste quand tu en as envie.</p></div>
      </header>

      {!currentUser && <AcademyStart rank={rank?.rank} rankLabel={rank?.rankLabel} />}

      <DailyCoachMission profile={null} onOpenExercises={onOpenExercises} />

      {currentUser && <AcademyStart rank={rank?.rank} rankLabel={rank?.rankLabel} />}

      {!currentUser && <section className="rounded-2xl border border-blue-900/70 bg-blue-950/20 p-4 text-sm leading-6 text-blue-100"><p className="font-black">Découvre librement la première mission</p><p className="mt-1 text-blue-100/75">Connecte-toi ensuite pour que Nox se souvienne de ce que vous apprenez ensemble et retrouve ta progression sur tous tes appareils.</p><Link href="/auth" className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-blue-700 px-4 font-bold">Se connecter quand je veux</Link></section>}

      <section className="rounded-2xl border border-indigo-900/65 bg-gradient-to-br from-indigo-950/40 via-gray-900 to-gray-950 p-4 sm:p-5" aria-labelledby="nox-progression-title">
        <div className="flex items-center gap-4">
          <NoxAvatar rank={rank?.rank} rankLabel={rank?.rankLabel} state={rank?.recentlyEvolved ? "success" : "idle"} size="regular" />
          <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[0.16em] text-indigo-300">Progression de Nox</p><h2 id="nox-progression-title" className="mt-1 text-xl font-black text-white">Nox — {rank?.rankLabel ?? "Écuyer"} <span aria-hidden="true">{asset.emblem}</span></h2><p className="mt-1 text-sm text-gray-300">{asset.description}</p><p className="mt-2 text-xs text-indigo-200">{!rank ? "Nox rassemble ce que vous avez déjà appris ensemble." : rank.nextRankLabel ? `Prochaine évolution : ${rank.nextRankLabel}. ${rank.remaining[0] ? `Encore ${rank.remaining[0]}.` : asset.milestone}` : "Dernier rang narratif atteint : votre apprentissage, lui, continue."}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-emerald-950/45 px-3 py-1.5 font-bold text-emerald-300">{mastered} concept{mastered > 1 ? "s" : ""} maîtrisé{mastered > 1 ? "s" : ""}</span><span className="rounded-full bg-amber-950/45 px-3 py-1.5 font-bold text-amber-300">{improving} thème{improving > 1 ? "s" : ""} en amélioration</span></div>
      </section>

      <NoxNotebook memory={memory.memory} loading={memory.loading} onReset={memory.reset} progression={rank} showProgressionSummary={false} />

      <section className="rounded-2xl border border-emerald-900/60 bg-emerald-950/15 p-4 sm:p-5">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-300">S’entraîner librement</p><div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-black text-white">Explorer les exercices</h2><p className="mt-1 text-sm text-gray-400">Tactiques, finales et parties célèbres, avec Nox à tes côtés.</p></div><button type="button" onClick={onOpenExercises} className="min-h-11 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-black text-white hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">Choisir un exercice</button></div>
      </section>

      <details className="group rounded-2xl border border-gray-800 bg-gray-900/60"><summary className="flex cursor-pointer list-none items-center justify-between px-4 py-4"><div><p className="text-xs font-black uppercase tracking-[0.14em] text-gray-500">Activité</p><h2 className="mt-1 font-black text-white">Régularité et statistiques</h2></div><span aria-hidden="true" className="text-gray-400 transition group-open:rotate-180">⌄</span></summary><div className="space-y-4 border-t border-gray-800 p-4"><ActivityStreak currentUser={currentUser} /><PlayerStatistics currentUser={currentUser} variant="analysis" /></div></details>
    </div>
  );
}

function AcademyStart({ rank, rankLabel }: { rank?: NoxRankId; rankLabel?: string }) {
  return (
      <section aria-labelledby="academy-start-title" className="flex flex-col gap-3 rounded-2xl border border-indigo-800 bg-gradient-to-br from-indigo-950/60 to-gray-900 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <NoxAvatar rank={rank} rankLabel={rankLabel} size="regular" state="tip" />
          <div className="min-w-0">
            <h2 id="academy-start-title" className="text-lg font-extrabold text-white">Les premiers pas</h2>
            <p className="mt-1 text-sm leading-6 text-gray-300">Découvre les pièces, les prises et ton premier mat avec Nox.</p>
          </div>
        </div>
        <Link href="/academy" className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300">Ouvrir l’Académie</Link>
      </section>
  );
}
