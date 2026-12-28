import ReplayMoment from "./ReplayMoment";
import Link from "next/link";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import type { NoxMission } from "@/lib/nox/missionTypes";
import type { NoxMemoryEnvelope } from "@/lib/nox/memoryTypes";
import type { postGameReview } from "@/lib/review/postGame";

type Props = {
  result: ReturnType<typeof postGameReview>;
  count: number;
  total: number;
  error?: string;
  busy: boolean;
  retry: () => void;
  show: () => void;
  mission: NoxMission | null;
  memory: NoxMemoryEnvelope | null;
};

const button = "inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-indigo-600 px-3 py-2 font-bold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const score = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 2, signDisplay: "exceptZero" });

export default function PostGameMentor({ result, count, total, busy, error, retry, show, mission, memory }: Props) {
  const moment = result.state === "moment" ? result : null;
  const concept = moment?.concept;
  const relevantMission = concept && mission?.conceptId === concept && mission.status !== "completed" &&
    !mission.preview && mission.exerciseIds.length > 0;
  const practice = concept === "king_safety" ? "Sécurité du roi" : "Prise du pion";
  const next = relevantMission ? "/?mode=progression&focus=daily-session" : "/academy";
  return (
    <section id="post-game" aria-label="Revue de la partie" className="scroll-mt-4 space-y-3 rounded-2xl border border-indigo-800 bg-linear-to-br from-indigo-950 to-gray-950 p-4 text-sm leading-5 text-slate-200">
      <header className="flex items-center gap-3">
        <NoxAvatar size="compact" showState={false} state="tip" />
        <div className="flex-1">
          <h2 className="text-base font-black text-white">La partie avec Nox</h2>
          <p role="status">{count}/{total} demi-coups analysés{busy ? " · en cours" : ""}</p>
          <progress aria-label="Analyse de la partie" max={total} value={count} className="h-1.5 w-full accent-teal-300" />
        </div>
      </header>
      {moment ? <>
        <div>
          <h3 className="font-bold text-teal-300">1 · Le moment clé</h3>
          <p className="mt-1 font-bold text-white">{moment.number}. {moment.side} · {moment.played}</p>
          <p>{moment.grade} · Du point de vue des {moment.side}, {moment.loss === null
            ? `l’adversaire peut forcer le mat en ${Math.abs(moment.after)} coup${moment.after === -1 ? "" : "s"}.`
            : `l’évaluation passe de ${score(moment.before)} à ${score(moment.after)}. Écart de ${moment.loss.toLocaleString("fr-FR")} pion${moment.loss >= 2 ? "s" : ""}.`}</p>
        </div>
        <div>
          <h3 className="font-bold text-teal-300">2 · À toi de jouer</h3>
          {!error && !busy && count === total && <ReplayMoment
            key={JSON.stringify([moment.index, moment.fen, moment.solution, moment.played])}
            moment={moment}
          />}
          <details className="mt-2">
            <summary className="cursor-pointer py-3 font-semibold text-indigo-200">Consulter l’alternative</summary>
            <p className="mt-1 font-bold text-white">{moment.alternative}.</p>
            <p>{moment.loss === null
              ? "Dans cette variante, Stockfish ne voit pas ce mat forcé."
              : "Stockfish préfère ce coup pour conserver l’évaluation de départ."}</p>
            <button type="button" className={button + " mt-2"} onClick={show}>Voir l’alternative sur le plateau</button>
          </details>
        </div>
        <div>
          <h3 className="font-bold text-teal-300">3 · À travailler</h3>
          {concept ? <>
            <p>{practice} · {relevantMission ? mission.title : concept === "king_safety" ? "Revois le roi et le mat au chapitre 3." : "Revois la prise en diagonale au chapitre 2."}</p>
            {relevantMission && memory?.profile.mastery[concept]?.status === "weakness" && <p>Ce thème figure aussi dans ton carnet.</p>}
            <Link href={next} className={button + " mt-2 bg-indigo-900"}>{relevantMission ? "Retrouver ma mission" : "Ouvrir l’Académie"}</Link>
          </> : <p>Rejoue les deux coups et compare les réponses possibles de l’adversaire.</p>}
        </div>
      </> : <>
        <p>{result.state === "limit" ? "La revue automatique est limitée à 600 demi-coups. Explore les positions sur le plateau."
          : error ? "Analyse incomplète. Les coups manquants ne sont pas notés."
          : result.state === "short" ? "Partie trop courte pour isoler un tournant. Rejoue les coups sur le plateau."
          : result.state === "partial" ? count === total ? "Les données ne concordent pas. Aucun tournant proposé." : "Je vérifie les coups. Tu peux déjà parcourir la partie."
          : "Je n’ai pas identifié de tournant assez net. Compare un coup de ton choix avec les variantes du moteur."}</p>
        {error && <><p role="alert">{error}</p><button disabled={busy} className={button} onClick={retry}>Réessayer l’analyse</button></>}
      </>}
    </section>
  );
}
