"use client";

import Picto from "@/components/Layout/Picto";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MissionSession } from "@/components/Coach/DailyCoachMission";
import type { CurrentUser } from "@/components/Layout/ProductWorkspace";
import NoxNotebook from "@/components/Nox/NoxNotebook";
import LessonTrack from "@/components/Academy/LessonTrack";
import NoxStage from "@/components/Nox/NoxStage";
import ActivityStreak from "@/components/Statistics/ActivityStreak";
import PlayerStatistics from "@/components/Statistics/PlayerStatistics";
import { PGN_EXAMPLES } from "@/data/pgn/examples";
import { useProgressBoard } from "@/hooks/useProgressBoard";
import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";
import { NOX_CONCEPT_IDS, type NoxConceptId } from "@/lib/nox/memoryTypes";
import { sessionPlan, skillState } from "@/lib/nox/skillMap";
import { buildNoxDailySession } from "@/lib/nox/dailySessionRules";
import { readStoredNoxDailySession } from "@/lib/nox/dailySessionStorage";

const labels: Record<NoxConceptId, string> = {
  development: "Développement", king_safety: "Sécurité du roi", hanging_pieces: "Pièces en prise",
  forks: "Fourchettes", calculation: "Calcul", material: "Échanges", positioning: "Placement", endgame: "Finales",
};
const tones = {
  "À découvrir": "text-slate-300", "À travailler": "text-amber-300",
  "En progrès": "text-sky-300", "Maîtrisée": "text-emerald-300",
};
const primary = "mt-3 inline-flex w-full min-h-12 items-center justify-center rounded-2xl world-action bg-teal-300 px-4 font-black text-slate-950 shadow-[0_4px_0_#13877f] hover:bg-teal-200 motion-safe:active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-teal-300";
const panel = "rounded-2xl border border-slate-800 bg-slate-900/70";
const summary = "cursor-pointer p-4 text-sm font-bold text-indigo-100";
const messages = {
  loading: "Nox prépare ton parcours…",
  changed: "Le compte a changé. Recharge la page pour ouvrir le bon carnet.",
  offline: "Progression indisponible. Vérifie ta connexion.",
  blocked: "Termine ta partie en ligne avant de reprendre l’entraînement.",
  resetError: "Réinitialisation non confirmée. Recharge le carnet pour vérifier.",
};

export default function ProgressWorkspace({ currentUser, onOpenExercises }: { currentUser: CurrentUser | null; onOpenExercises: () => void }) {
  const scope = currentUser ? currentUser.scope ?? "" : "guest";
  const { state, load } = useProgressBoard(scope);
  const focus = useSearchParams().get("focus");
  const sessionRef = useRef<HTMLDetailsElement>(null);


  function openSession() {
    const section = sessionRef.current;
    if (!section) return;
    section.open = true;
    section.querySelector("summary")?.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
  }
  useEffect(() => {
    if (state.status === "ready" && (focus === "daily-session" || focus === "daily-mission")) openSession();
  }, [state.status, focus]);

  if (state.status !== "ready") return (
    <section id="progression-workspace" className={panel + " mx-auto max-w-lg p-5"}>
      <p role="status">{messages[state.status]}</p>
      {state.status !== "loading" && state.status !== "blocked" &&
        <button className={primary} onClick={() => state.status === "changed" ? location.reload() : void load()}>
          {state.status === "changed" ? "Recharger" : "Réessayer"}
        </button>}
    </section>
  );

  const { memory, rank, lessons, mission } = state.board;
  const plan = sessionPlan(memory.profile, mission);
  const session = buildNoxDailySession({ mission: plan.mission, scope, stored: readStoredNoxDailySession(scope) });
  const available = mission.exerciseIds.length > 0 && mission.exerciseIds.every(id => PGN_EXAMPLES.some(item => item.id === id));
  const next = ACADEMY_LESSONS.find(lesson => !lessons?.includes(lesson.id));
  const daily = available && session.status !== "completed" &&
    (plan.supported || session.status === "started" || !next);
  const academy = !daily && !!next;
  const established = Object.values(memory.profile.mastery).some(item => skillState(item) !== "À découvrir");
  const goal = daily ? plan.goal : academy ? next.title : "Résous une position sans indice.";
  const reason = daily ? plan.mission.reason : !academy ? "Choisis une position libre pour mettre tes acquis à l’essai."
    : !lessons ? "Ouvre le parcours pour retrouver les leçons disponibles."
    : lessons.length ? "Poursuis le parcours guidé là où tu t’es arrêté sur cet appareil."
    : "Commence par déplacer un pion sur l’échiquier, à ton rythme.";

  return (
    <div id="progression-workspace" className="mx-auto max-w-4xl scroll-mt-20 space-y-4 pb-14">
      <section className="world-panel overflow-hidden rounded-[28px] border border-indigo-500/60 bg-linear-to-br from-[#32296a] via-[#201d50] to-[#11162e] p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <NoxStage rank={rank.rank} compact />
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Progresser · {currentUser ? "Objectif" : "Découverte"}</p>
            <p className="mt-1 text-sm font-semibold text-indigo-200">Nox · {rank.rankLabel}</p>
            <h1 className="mt-1 text-xl font-black leading-tight text-white sm:text-2xl">{goal}</h1>
          </div>
        </div>
        <p className="mt-1 text-sm leading-5 text-slate-300">{reason}</p>
        {academy ? <Link className={primary} href="/academy">Ouvrir l’Académie</Link>
          : <button className={primary} onClick={daily ? openSession : onOpenExercises}>
            {daily ? session.status === "started" ? "Reprendre ma session" : "Ouvrir la session du jour" : "Choisir un exercice"}
          </button>}
        {lessons && <div className="mt-5"><LessonTrack completed={lessons} /></div>}
        <p className="mt-3 text-xs leading-5 text-slate-300">
          Académie · {lessons ? next ? `${lessons.length}/${ACADEMY_LESSONS.length} leçons sur cet appareil` : "Parcours terminé" : "Suivi local indisponible"}.
          {" "}Les leçons et les rejeux guidés ne valident pas la maîtrise autonome.
        </p>
      </section>

      {available && <SessionPanel
        ref={sessionRef}
        label={`Session du jour · ${labels[mission.conceptId]} · ${session.status === "completed" ? "Terminée" : session.estimatedMinutes + " min"}`}
      >
        <MissionSession mission={plan.mission} scope={scope} onOpenExercises={onOpenExercises} />
      </SessionPanel>}

      <section aria-labelledby="skills-title" className="space-y-2">
        <h2 id="skills-title" className="text-lg font-bold">Carte des compétences</h2>
        <p className="text-sm leading-5 text-slate-300">{!currentUser
          ? "Connecte-toi pour garder tes observations."
          : established ? "Ouvre un thème pour voir les observations du Carnet."
          : "Il faut au moins trois observations par thème pour confirmer une tendance."}</p>
        <div className="grid grid-cols-2 items-start gap-2 md:grid-cols-4">
          {NOX_CONCEPT_IDS.map(id => {
            const item = memory.profile.mastery[id];
            const status = skillState(item);
            const count = item?.observations ?? 0;
            return <details key={id} className={panel}>
              <summary className="cursor-pointer list-none p-3 focus-visible:outline-2 focus-visible:outline-teal-300">
                <span className="world-trigger mb-2 grid size-9 place-items-center rounded-xl"><Picto name={id} size={22} /></span>
                <span className="block text-sm font-extrabold">{labels[id]}</span>
                <span className={tones[status] + " mt-1 block text-xs font-bold"}>{status}</span>
                <span className="mt-1 flex justify-between text-xs text-slate-400">{count} observation{count > 1 ? "s" : ""}<span aria-hidden>⌄</span></span>
              </summary>
              <p className="border-t border-slate-800 p-3 text-xs leading-5 text-slate-200">
                {item && <>Réussites · {item.successes}<br/>Échecs · {item.failures}<br/>Dernier signal · {new Date(item.lastObservedAt).toLocaleDateString("fr-FR")}<br/></>}
                {count < 3 ? "Minimum de 3 observations." : status === "À découvrir" ? "Tendance encore incertaine." : "État confirmé par le Carnet."}
              </p>
            </details>;
          })}
        </div>
      </section>
      <NoxNotebook memory={memory} loading={false} onReset={() => load(true)} progression={rank} />
      <nav className="flex flex-wrap gap-x-5 text-sm font-bold text-indigo-200" aria-label="Autres activités">
        {!academy && <Link className="py-3" href="/academy">Ouvrir l’Académie</Link>}
        {(daily || academy) && <button className="py-3" onClick={onOpenExercises}>Choisir un exercice</button>}
        {!currentUser && <Link className="py-3" href="/auth">Se connecter</Link>}
      </nav>
      <details className={panel}>
        <summary className={summary}>Régularité et statistiques</summary>
        <ActivityStreak currentUser={currentUser} />
        <PlayerStatistics currentUser={currentUser} variant="analysis" />
      </details>
    </div>
  );
}

// A collapsed panel must not record a session view or change the resume cache.
function SessionPanel({ ref, label, children }: {
  ref: React.Ref<HTMLDetailsElement>;
  label: string;
  children: React.ReactNode;
}) {
  const [visited, setVisited] = useState(false);
  return <details ref={ref} className={panel + " scroll-mt-20"}
    onToggle={event => { if (event.currentTarget.open) setVisited(true); }}>
    <summary className={summary}>{label}</summary>
    {visited && children}
  </details>;
}
