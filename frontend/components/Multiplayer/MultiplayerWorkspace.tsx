"use client";

import Picto, { type SymbolName } from "@/components/Layout/Picto";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Chess } from "chess.js";

import ChessBoard from "@/components/ChessBoard";
import { expandGame } from "./fullscreen";
import MatchStage from "./MatchStage";
import DuelSetup from "./DuelSetup";
import type { CurrentUser } from "@/components/Layout/ProductWorkspace";
import OnlineLobby from "@/components/Multiplayer/OnlineLobby";
import OnlineMatch from "@/components/Multiplayer/OnlineMatch";
import CommunityHub from "@/components/Multiplayer/CommunityHub";
import MultiplayerProfileBar from "@/components/Multiplayer/MultiplayerProfileBar";
import { useChessGame } from "@/hooks/useChessGame";
import { useOnlineGame } from "@/hooks/useOnlineGame";
import { useAiOpponent } from "@/hooks/useAiOpponent";
import { getAiLevel, getAiPersona } from "@/lib/ai/opponents";
import { trackBetaEvent } from "@/lib/beta/client";
import { useNoxMission } from "@/hooks/useNoxMission";
import { buildNoxDailySession, resolvedTimeZone } from "@/lib/nox/dailySessionRules";
import { readStoredNoxDailySession } from "@/lib/nox/dailySessionStorage";
import KnightlyRitualCard from "@/components/Nox/KnightlyRitualCard";
import { ritualPlayKind } from "@/lib/nox/ritualRules";

export type MultiplayerKind =
  | "launcher"
  | "online"
  | "friend"
  | "ai"
  | "local"
  | "community";

export default function MultiplayerWorkspace({
  currentUser,
  requestedKind,
  onKindChange,
  onOpenGameReview,
  onAnalyze,
  onAnalyzePgn,
  onHistory,
  onOpenProgress,
}: {
  currentUser: CurrentUser | null;
  requestedKind: MultiplayerKind;
  onKindChange: (kind: MultiplayerKind) => void;
  onOpenGameReview: (
    gameId: string,
  ) => Promise<void>;
  onAnalyze: () => void;
  onAnalyzePgn: (pgn: string, side?: "white" | "black") => void;
  onHistory: () => void;
  onOpenProgress: () => void;
}) {
  const kind = requestedKind;
  const online = useOnlineGame(
    Boolean(currentUser) && (kind === "online" || kind === "friend"),
  );

  function selectKind(nextKind: MultiplayerKind): void {
    if (nextKind === "local") expandGame();
    onKindChange(nextKind);
  }

  return (
    <div id="multiplayer-workspace" className="scroll-mt-20 space-y-4 sm:space-y-6">
      {(currentUser || (kind === "online" || kind === "friend")) && <MultiplayerProfileBar
        currentUser={currentUser}
        onOpenCommunity={() => selectKind("community")}
      />}

      {kind === "launcher" ? (
        <PlayLauncher currentUser={currentUser} onSelect={selectKind} onAnalyze={onAnalyze} onHistory={onHistory} onOpenProgress={onOpenProgress} />
      ) : kind === "community" ? (
        <CommunityHub
          currentUser={currentUser}
          onPlay={(nextKind) => selectKind(nextKind ?? "launcher")}
        />
      ) : kind === "online" || kind === "friend" ? (
        <div className="space-y-4">
          {!online.game && (
            <ModeHeader
              title={kind === "friend" ? "Jouer avec un ami" : "Jouer en ligne"}
              description={
                kind === "friend"
                  ? "Crée une invitation ou rejoins un code privé"
                  : "Match classé contre un joueur proche de ton Elo"
              }
              onBack={() => selectKind("launcher")}
            />
          )}
          {online.game ? (
          <OnlineMatch
            game={online.game}
            error={online.error}
            isLoading={online.isLoading}
            onMove={online.move}
            onResign={online.resign}
            onOfferDraw={online.offerDraw}
            onAcceptDraw={online.acceptDraw}
            onDeclineDraw={online.declineDraw}
            onLeave={online.leave}
            onRematch={online.rematch}
            onOpenReview={
              onOpenGameReview
            }
          />
        ) : (
          <OnlineLobby
            currentUser={currentUser}
            view={kind === "friend" ? "friend" : "matchmaking"}
            isLoading={online.isLoading}
            error={online.error}
            onCreate={online.create}
            onJoin={online.join}
            onFindMatch={online.findMatch}
          />
        )}
        </div>
      ) : kind === "ai" ? (
        <div className="space-y-4">
          <ModeHeader
            title="Contre l’ordinateur"
            description="Règle ton duel avant de jouer"
            onBack={() => selectKind("launcher")}
          />
          <BoardMatch key="ai" computer onAnalyze={onAnalyzePgn} />
        </div>
      ) : (
        <div className="space-y-4">
          <ModeHeader
            title="Jouer sur cet écran"
            description="À deux, aucun classement"
            onBack={() => selectKind("launcher")}
          />
          <BoardMatch key="local" onAnalyze={onAnalyzePgn} />
        </div>
      )}

      {kind !== "launcher" && kind !== "community" && <FairPlayNotice />}
    </div>
  );
}

function BoardMatch({ computer = false, onAnalyze }: {
  computer?: boolean;
  onAnalyze: (pgn: string, side?: "white" | "black") => void;
}) {
  const game = useChessGame();
  const opponent = useAiOpponent(game, false, "beginner");
  const [confirm, setConfirm] = useState(false);
  const position = useMemo(() => {
    const board = new Chess();
    if (game.moves.length) board.loadPgn(game.pgn);
    return board;
  }, [game.pgn, game.moves.length]);
  const result = getLocalGameResult(position);
  useBetaGameEvents(game.moves.length, result);
  if (computer && !opponent.enabled) return <DuelSetup opponent={opponent} />;

  const side = position.turn() === "w" ? "white" : "black";
  const color = opponent.playerColor === "white" ? "Blancs" : "Noirs";
  const status = result ?? (computer
    ? opponent.error ? "Ordinateur en pause" : side === opponent.playerColor ? "À toi de jouer" : "L’ordinateur réfléchit…"
    : side === "white" ? "Aux Blancs de jouer" : "Aux Noirs de jouer");
  const title = computer ? `${getAiPersona(opponent.personaId).name} · ${getAiLevel(opponent.levelId).label}` : "Partie à deux";
  const message = result ? "Partie terminée ! On la regarde ensemble ?"
    : computer ? `Tu joues les ${color}. Je te retrouve après la partie !` : "À vous deux ! Touchez une pièce puis sa destination.";
  function restart() {
    setConfirm(false);
    if (computer) opponent.startNewGame();
    else game.reset();
  }

  return <MatchStage title={title} status={status} message={message}>
    <div>
      <ChessBoard game={game} mode="competitive" presentationOnly
        playerColor={computer ? opponent.playerColor : null}
        interactionDisabled={!!result || confirm || (computer && opponent.isThinking)} />
    </div>
    <aside className="space-y-2">
      {opponent.error && !result && <div role="alert" className="rounded-2xl bg-red-950 p-3">
        <p>{opponent.error}</p>
        <button type="button" className="min-h-11 font-bold underline" onClick={opponent.retry}>Réessayer</button>
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-1 text-sm font-bold">
        <span>{computer ? "Toi · " + color : "Sans classement"}{game.moves.length > 0 && " · Dernier coup " + game.moves.at(-1)}</span>
        {!result && !confirm && <button type="button" className="min-h-11 rounded-xl bg-white/10 px-3" onClick={() => setConfirm(true)}>
          {computer ? "Changer les réglages" : "Nouvelle partie"}
        </button>}
      </div>
      {confirm && !result && <div className="world-panel rounded-2xl border p-3">
        <p>Arrêter cette partie ? Les coups seront perdus.</p>
        <button type="button" className="min-h-11 px-2 font-bold" onClick={() => setConfirm(false)}>Continuer</button>
        <button type="button" className="min-h-11 px-2 text-rose-200" onClick={() => {
          if (computer) { opponent.stop(); setConfirm(false); game.reset(); }
          else restart();
        }}>Arrêter</button>
      </div>}
      {result && <FinishedLocalGame onAnalyze={() => onAnalyze(game.pgn, computer ? opponent.playerColor : undefined)} onRematch={restart} />}
      {result && computer && <button type="button" className="min-h-11 w-full" onClick={opponent.stop}>Changer les réglages</button>}
    </aside>
  </MatchStage>;
}

export function PlayLauncher({
  currentUser,
  onSelect,
  onAnalyze,
  onHistory,
  onOpenProgress,
}: {
  currentUser: CurrentUser | null;
  onSelect: (kind: MultiplayerKind) => void;
  onAnalyze: () => void;
  onHistory: () => void;
  onOpenProgress: () => void;
}) {
  const router = useRouter();
  const previewGame = useChessGame();
  const { mission, scope } = useNoxMission();
  const dailySession = useMemo(() => mission ? buildNoxDailySession({ mission, scope, stored: mission.preview || !scope ? null : readStoredNoxDailySession(scope), timeZone: resolvedTimeZone() }) : null, [mission, scope]);

  return (
    <section className="w-auto rounded-3xl sm:mx-auto sm:w-full sm:max-w-7xl sm:rounded-3xl sm:border">
      <KnightlyRitualCard currentUser={currentUser} mission={mission} dailySession={dailySession} onPlay={(resume) => onSelect(ritualPlayKind(resume, Boolean(currentUser)))} onProgress={onOpenProgress} onDiscover={onAnalyze} onLearn={() => router.push("/academy")} />

      <div className="grid items-start gap-4 pt-4 sm:gap-5 sm:p-6 xl:grid-cols-[minmax(560px,720px)_minmax(320px,390px)] xl:justify-center">
        <div className="hidden min-w-0 md:block">
          <ChessBoard
            game={previewGame}
            mode="competitive"
            interactionDisabled
            presentationOnly
          />
          <p className="mt-2 px-2 text-center text-xs text-gray-400 sm:mt-3">
            Aperçu de l’échiquier · choisis un mode pour jouer.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pb-3 sm:gap-3 sm:px-0 sm:pb-0 xl:grid-cols-1">
        <LaunchChoice
          icon="ai"
          title="contre l’ordinateur"
          description="Sans compte"
          onClick={() => onSelect("ai")}
        />
        <LaunchChoice
          icon="online"
          title="en ligne"
          description={currentUser ? "Un adversaire de ton niveau" : "Compte nécessaire"}
          onClick={() => onSelect("online")}
        />
        <LaunchChoice
          icon="friend"
          title="avec un ami"
          description={currentUser ? "Invitation privée" : "Compte nécessaire"}
          onClick={() => onSelect("friend")}
        />
        <LaunchChoice
          icon="local"
          title="sur cet écran"
          description="Deux joueurs, un appareil"
          onClick={() => onSelect("local")}
        />
        <div className="col-span-2 grid grid-cols-2 gap-2 xl:col-span-1">
          <button type="button" onClick={onAnalyze} className="flex items-center justify-center gap-2 min-h-12 rounded-xl border border-violet-800 bg-violet-950/25 px-3 py-2 text-left text-xs font-bold text-violet-200 hover:bg-violet-950/45"><Picto name="coach" size={19} />Analyser avec Nox</button>
          <button type="button" onClick={onHistory} className="flex items-center justify-center gap-2 min-h-12 rounded-xl border border-gray-700 bg-gray-950/45 px-3 py-2 text-left text-xs font-bold text-gray-300 hover:bg-gray-800"><Picto name="history" size={19} />Mes parties</button>
        </div>
        </div>
      </div>
    </section>
  );
}

function LaunchChoice({
  icon,
  title,
  description,
  onClick,
}: {
  icon: SymbolName;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Jouer ${title} · ${description}`}
      className="launch-card group flex min-h-32 flex-col items-center gap-2 rounded-3xl border p-3 text-center xl:text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 motion-reduce:transition-none xl:min-h-20 xl:flex-row xl:items-center xl:gap-3"
    >
      <span
        aria-hidden="true"
        className="launch-symbol grid size-12 shrink-0 place-items-center rounded-2xl"
      >
        <Picto name={icon} size={29} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-extrabold leading-tight first-letter:uppercase text-white xl:text-base">{title}</span>
        <span className="mt-1 block text-xs leading-5 text-gray-300">
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="hidden text-lg text-gray-400 group-hover:text-white xl:block"
      >
        →
      </span>
    </button>
  );
}

function ModeHeader({
  title,
  description,
  onBack,
}: {
  title: string;
  description: string;
  onBack: () => void;
}) {
  return (
    <header className="mx-auto flex max-w-5xl items-center gap-3 rounded-xl border border-gray-800 bg-gray-900/75 px-3 py-2.5">
      <button
        type="button"
        onClick={onBack}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gray-700 text-gray-300 transition hover:bg-gray-800 hover:text-white"
        aria-label="Revenir au choix du mode de jeu"
      >
        ←
      </button>
      <div className="min-w-0">
        <h1 className="truncate text-sm font-black text-white">{title}</h1>
        <p className="truncate text-xs text-gray-500">{description}</p>
      </div>
    </header>
  );
}

function FairPlayNotice() {
  return (
    <details className="group rounded-2xl border border-violet-900/50 bg-violet-950/20">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-300"
        >
          ♟
        </span>
        <div>
          <h2 className="text-sm font-semibold text-violet-100">
            Partie sans assistance
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Les conseils de Nox restent masqués jusqu’au résultat.
          </p>
        </div>
        </div>
        <span className="text-violet-300 transition group-open:rotate-180">
          ⌄
        </span>
      </summary>
      <p className="border-t border-violet-900/40 px-4 py-3 text-sm leading-6 text-gray-400">
        Nox ne donne ni évaluation ni suggestion pendant la partie. L’analyse sera proposée seulement après
        le résultat.
      </p>
    </details>
  );
}

function FinishedLocalGame({ onAnalyze, onRematch }: { onAnalyze: () => void; onRematch: () => void }) {
  return <section className="mt-4 rounded-xl border border-violet-700/80 bg-violet-950/35 p-4"><p className="text-xs font-black uppercase tracking-[0.14em] text-violet-300">Partie terminée</p><p className="mt-1 text-sm leading-6 text-gray-200">Retrouve les coups joués dans la revue.</p><button type="button" onClick={onAnalyze} className="mt-3 min-h-11 w-full rounded-xl bg-violet-600 px-4 text-sm font-black text-white hover:bg-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300">Analyser avec Nox</button><button type="button" onClick={onRematch} className="mt-2 min-h-10 w-full rounded-lg px-3 text-xs font-bold text-gray-400 hover:bg-gray-800 hover:text-white">Rejouer sans analyser</button></section>;
}

function useBetaGameEvents(moveCount: number, result: string | null) {
  const started = useRef(false);
  const completed = useRef(false);
  useEffect(() => {
    if (moveCount === 0) { started.current = false; completed.current = false; return; }
    if (!started.current) { started.current = true; trackBetaEvent("game_started"); }
    if (result && !completed.current) { completed.current = true; trackBetaEvent("game_completed"); }
  }, [moveCount, result]);
}

function getLocalGameResult(game: Chess): string | null {
  if (game.isCheckmate()) {
    return game.turn() === "w"
      ? "Échec et mat · Victoire des Noirs"
      : "Échec et mat · Victoire des Blancs";
  }
  if (game.isStalemate()) return "Partie nulle par pat";
  if (game.isThreefoldRepetition()) return "Partie nulle par répétition";
  if (game.isInsufficientMaterial()) {
    return "Partie nulle : matériel insuffisant";
  }
  if (game.isDraw()) return "Partie nulle";
  return null;
}
