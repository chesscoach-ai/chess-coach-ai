"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import OnlineGameHistory, {
  type OpenedGameReview,
} from "@/components/Analysis/OnlineGameHistory";
import AnalysisAccess from "@/components/Analysis/AnalysisAccess";
import GameWorkspace from "@/components/Layout/GameWorkspace";
import WorkspaceMenu from "@/components/Layout/WorkspaceMenu";
import MultiplayerWorkspace, {
  type MultiplayerKind,
} from "@/components/Multiplayer/MultiplayerWorkspace";
import AnalysisPaywall from "@/components/Billing/AnalysisPaywall";
import ExerciseLibraryPage from "@/components/Exercises/ExerciseLibraryPage";
import ExerciseTrainer from "@/components/Exercises/ExerciseTrainer";
import ProgressWorkspace from "@/components/Progression/ProgressWorkspace";
import SectionErrorBoundary from "@/components/Layout/SectionErrorBoundary";
import { trackBetaEvent } from "@/lib/beta/client";
import type { AnalysisEntitlement } from "@/lib/billing/types";
import {
  ApiService,
  setActiveGameReviewId,
} from "@/services/api/ApiService";

export type ProductMode =
  | "multiplayer"
  | "analysis"
  | "exercises"
  | "progression";

export type CurrentUser = {
  scope?: string | null;
  name: string;
  email: string;
};

function requestedProductMode(value: string | null): ProductMode {
  if (value === "analysis" || value === "exercises" || value === "progression") {
    return value;
  }
  return "multiplayer";
}

export default function ProductWorkspace({
  currentUser,
  analysisEntitlement,
}: {
  currentUser: CurrentUser | null;
  analysisEntitlement: AnalysisEntitlement;
}) {
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<ProductMode>(() =>
    requestedProductMode(searchParams.get("mode")),
  );
  const [exerciseView, setExerciseView] =
    useState<"library" | "training">("library");
  const [openedReview, setOpenedReview] =
    useState<OpenedGameReview | null>(
      null,
    );
  const [historyRefreshKey, setHistoryRefreshKey] =
    useState(0);
  const [reviewError, setReviewError] =
    useState("");
  const [directSide, setDirectSide] = useState<"white" | "black">();
  const [directAnalysisPgn, setDirectAnalysisPgn] = useState<string | undefined>();
  const [requestedMultiplayerKind, setRequestedMultiplayerKind] =
    useState<MultiplayerKind>("launcher");

  useEffect(() => {
    const requestedMode = searchParams.get("mode");
    const requestedKind = searchParams.get("kind");
    const requestedFocus = searchParams.get("focus");
    const timer = window.setTimeout(() => {
      if (
        requestedMode === "multiplayer" ||
        requestedMode === "analysis" ||
        requestedMode === "exercises" ||
        requestedMode === "progression"
      ) {
        setMode(requestedMode);
      }
      if (
        requestedKind === "online" ||
        requestedKind === "friend" ||
        requestedKind === "ai" ||
        requestedKind === "local" ||
        requestedKind === "community"
      ) {
        setRequestedMultiplayerKind(requestedKind);
        setMode("multiplayer");
      }
      if (requestedFocus === "daily-mission" || requestedFocus === "daily-session") {
        setMode("progression");
        scrollAfterRender(requestedFocus === "daily-session" ? "daily-session" : "daily-coach");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    if (mode !== "analysis" || !analysisEntitlement.hasAccess) return;

    // Vérifie la readiness sans déclencher une analyse coûteuse.
    void ApiService.getHealth().catch(() => {
      // AnalysisPanel garde son bouton de relance et affiche l'erreur utile.
    });
  }, [analysisEntitlement.hasAccess, mode]);

  useEffect(() => {
    if (mode === "analysis") trackBetaEvent("first_analysis");
  }, [mode]);

  function handleReviewReady(
    review: OpenedGameReview,
  ): void {
    setActiveGameReviewId(
      review.game.id,
    );
    setOpenedReview(review);
    setDirectAnalysisPgn(undefined);
    setMode("analysis");
    setReviewError("");
  }

  function openDirectAnalysis(pgn?: string, side?: "white" | "black"): void {
    setDirectSide(side);
    setOpenedReview(null);
    setDirectAnalysisPgn(pgn);
    setReviewError("");
    setMode("analysis");
    scrollAfterRender("game-board");
  }

  async function openReviewFromGame(
    gameId: string,
  ): Promise<void> {
    try {
      const response = await fetch(
        `/api/multiplayer/games/${gameId}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
        },
      );
      const payload =
        (await response.json()) as
          | OpenedGameReview
          | {
              message?: string;
            };
      if (
        !response.ok ||
        !("game" in payload) ||
        !("allowance" in payload)
      ) {
        throw new Error(
          "message" in payload &&
          payload.message
            ? payload.message
            : "Ce bilan ne peut pas être ouvert.",
        );
      }
      handleReviewReady(payload);
    } catch (error) {
      setMode("analysis");
      setReviewError(
        error instanceof Error
          ? error.message
          : "Ce bilan ne peut pas être ouvert.",
      );
    }
  }

  function scrollAfterRender(targetId: string): void {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    });
  }

  function selectMobileMode(nextMode: ProductMode): void {
    if (nextMode === "multiplayer") {
      setRequestedMultiplayerKind("launcher");
    }
    setMode(nextMode);
    scrollAfterRender(
      nextMode === "multiplayer"
        ? "multiplayer-workspace"
        : nextMode === "analysis"
          ? "game-board"
          : nextMode === "exercises"
            ? "exercise-workspace"
            : "progression-workspace",
    );
  }

  function openExercises(): void {
    setMode("exercises");
    scrollAfterRender("exercise-workspace");
  }

  function openProgress(): void {
    setMode("progression");
    scrollAfterRender("progression-workspace");
  }

  function openCommunity(): void {
    setRequestedMultiplayerKind("community");
    setMode("multiplayer");
    scrollAfterRender("multiplayer-workspace");
  }

  function openHistory(): void {
    setMode("analysis");
    scrollAfterRender("game-history");
  }

  return (
    <div className="w-full">
      <WorkspaceMenu
        pillar={mode === "analysis" ? "coach" : mode === "multiplayer" && requestedMultiplayerKind === "community" ? "clan" : mode === "progression" || mode === "exercises" ? "progress" : "play"}
        onPlay={() => selectMobileMode("multiplayer")}
        onCoach={() => openDirectAnalysis()}
        onProgress={openProgress}
        onClan={openCommunity}
      />

      {mode === "analysis" ? (
        <div className="space-y-6">
          {reviewError && (
            <p
              role="alert"
              className="rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-200"
            >
              {reviewError}
            </p>
          )}

          {analysisEntitlement.hasAccess || openedReview || !currentUser ? (
            <>
            <AnalysisAccess>
            <GameWorkspace
              authenticated={Boolean(currentUser)}
              key={
                openedReview?.game.id ?? directAnalysisPgn ?? "free-analysis"
              }
              initialPgn={
                openedReview?.game.pgn ?? directAnalysisPgn
              }
              reviewGameId={
                openedReview?.game.id
              }
              reviewedPlayerColor={
                openedReview?.game.youAre ?? directSide
              }
              onReviewSaved={() => {
                setHistoryRefreshKey(
                  (current) =>
                    current + 1,
                );
              }}
            />
            </AnalysisAccess>
            {!currentUser && <p className="rounded-xl border border-gray-800 bg-gray-900/55 px-4 py-3 text-sm leading-6 text-gray-400"><strong className="text-gray-200">Mode découverte.</strong> Tu peux jouer et lire les explications de Nox. La connexion sert seulement à retrouver ce qu’il apprend de tes parties.</p>}
            </>
          ) : (
            <AnalysisPaywall
              currentUser={currentUser}
              entitlement={
                analysisEntitlement
              }
              onContinueFree={openProgress}
            />
          )}

          <OnlineGameHistory
            currentUser={currentUser}
            entitlement={analysisEntitlement}
            refreshKey={
              historyRefreshKey
            }
            activeGameId={
              openedReview?.game.id
            }
            onOpenReview={
              handleReviewReady
            }
          />
        </div>
      ) : mode === "multiplayer" ? (
        <MultiplayerWorkspace
          currentUser={currentUser}
          requestedKind={requestedMultiplayerKind}
          onKindChange={setRequestedMultiplayerKind}
          onOpenGameReview={
            openReviewFromGame
          }
          onAnalyze={() => openDirectAnalysis()}
          onAnalyzePgn={openDirectAnalysis}
          onHistory={openHistory}
          onOpenProgress={openProgress}
        />
      ) : mode === "exercises" ? (
        <div id="exercise-workspace" className="scroll-mt-20">
          {exerciseView === "library" ? (
            <ExerciseLibraryPage
              embedded
              onExit={openProgress}
              onTrainingStart={() => setExerciseView("training")}
            />
          ) : (
            <ExerciseTrainer
              embedded
              onExit={() => setExerciseView("library")}
            />
          )}
        </div>
      ) : (
        <SectionErrorBoundary title="Progresser se repose un instant" message="L’échiquier reste disponible pendant que nous remettons les notes de Nox en ordre." action={<button type="button" onClick={() => selectMobileMode("multiplayer")} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">Revenir à Jouer</button>}>
          <ProgressWorkspace key={currentUser?.email ?? "guest"} currentUser={currentUser} onOpenExercises={openExercises} />
        </SectionErrorBoundary>
      )}

      <MobileDock
        pillar={mode === "analysis" ? "coach" : mode === "multiplayer" && requestedMultiplayerKind === "community" ? "clan" : mode === "progression" || mode === "exercises" ? "progress" : "play"}
        onPlay={() => selectMobileMode("multiplayer")}
        onCoach={() => openDirectAnalysis()}
        onProgress={openProgress}
        onClan={openCommunity}
      />
    </div>
  );
}

export function MobileDock({
  pillar,
  onPlay,
  onCoach,
  onProgress,
  onClan,
}: {
  pillar: "play" | "coach" | "progress" | "clan";
  onPlay: () => void;
  onCoach: () => void;
  onProgress: () => void;
  onClan: () => void;
}) {
  const itemClass =
    "flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[10px] font-bold transition active:scale-95";

  return (
    <nav
      aria-label="Navigation mobile principale"
      className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-gray-800 bg-gray-950/95 px-2 pt-2 shadow-[0_-12px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex max-w-md gap-1">
        <button
          type="button"
          aria-current={pillar === "play" ? "page" : undefined}
          onClick={onPlay}
          className={`${itemClass} ${
            pillar === "play"
              ? "bg-blue-600/20 text-blue-300"
              : "text-gray-500"
          }`}
        >
          <DockIcon path="M8 5v14l11-7L8 5Z" />
          Jouer
        </button>
        <button
          type="button"
          aria-current={pillar === "progress" ? "page" : undefined}
          onClick={onProgress}
          className={`${itemClass} ${
            pillar === "progress"
              ? "bg-violet-600/20 text-violet-300"
              : "text-gray-500"
          }`}
        >
          <DockIcon path="M12 3 4 7v10l8 4 8-4V7l-8-4Zm0 0v18M4 7l8 4 8-4" />
          Progresser
        </button>
        <button
          type="button"
          aria-current={pillar === "clan" ? "page" : undefined}
          onClick={onClan}
          className={`${itemClass} ${
            pillar === "clan"
              ? "bg-red-700/20 text-red-300"
              : "text-gray-500"
          }`}
        >
          <DockIcon path="M6 18 18 6M8 6l10 10M5 19l3-1-2-2-1 3Zm14-14-3 1 2 2 1-3Z" />
          Clan
        </button>
      </div>
      <button type="button" aria-label="Analyser avec Nox" aria-current={pillar === "coach" ? "page" : undefined} onClick={onCoach} className={`absolute -top-12 right-3 flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs font-black shadow-lg backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${pillar === "coach" ? "border-violet-400 bg-violet-700 text-white" : "border-violet-800 bg-gray-950/95 text-violet-300"}`}><DockIcon path="M9 18h6M10 22h4M8 2h8l2 7-6 7-6-7 2-7Z" />Nox</button>
    </nav>
  );
}

function DockIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
