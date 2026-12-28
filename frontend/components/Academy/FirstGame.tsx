"use client";

import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Chessboard } from "react-chessboard";
import { type Move, type Square } from "chess.js";
import { ReviewIdentity } from "@/components/Analysis/AnalysisAccess";
import { useTapToMove } from "@/components/ChessBoard/useTapToMove";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import { matchStep, outcome, practicePosition, promptFor, replyControl, type Step } from "@/lib/academy/firstGame";
import { describeMove, pieceNames } from "@/lib/review/postGame";
import { ApiService } from "@/services/api/ApiService";

const button = "min-h-11 rounded-xl bg-slate-800 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-teal-300";

export default function FirstGame() {
  const identity = useContext(ReviewIdentity);
  const [line, setLine] = useState<Step[]>([]);
  const [confirm, setConfirm] = useState(false);
  const { board, moves } = useMemo(() => practicePosition(line), [line]);
  const play = useCallback(({ from, to, promotion }: Step) => {
    setLine(previous => previous === line ? [...line, { from, to, promotion }] : previous);
  }, [line]);
  const result = outcome(board);
  const fen = board.fen();

  return <>
    <div className="mb-2 flex items-center justify-between gap-2">
      <h1 className="text-xl font-black">Ma première partie</h1>
      <span className="text-sm text-slate-300">Tu as les Blancs</span>
    </div>
    {identity && <Turn key={fen} board={board} moves={moves} result={result}
      play={play} />}
    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
      {confirm && !result && <button className={button} onClick={() => setConfirm(false)}>Continuer</button>}
      <button className={button} onClick={() => {
        if (line.length && !confirm && !result) return setConfirm(true);
        setConfirm(false);
        setLine([]);
      }}>{confirm && !result ? "Confirmer le redémarrage" : "Recommencer"}</button>
      <span className="text-xs text-slate-400">Partie locale, perdue en quittant la page.</span>
    </div>
  </>;
}

type TurnProps = ReturnType<typeof practicePosition> & { result: string | null; play: (step: Step) => void };

function Turn({ board, moves, result, play }: TurnProps) {
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [promotion, setPromotion] = useState<Move[]>([]);
  const [reveal, setReveal] = useState(false);
  const [question, setQuestion] = useState(false);
  const legal = useMemo(() => board.moves({ verbose: true }), [board]);
  const fen = board.fen();
  const thinking = !result && board.turn() === "b";
  const enabled = !result && !thinking && !promotion.length;

  useEffect(() => {
    if (!thinking) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await ApiService.requestAiMove(
          { fen, levelId: "beginner", personaId: "balanced" }, { signal: controller.signal });
        const reply = matchStep(legal, response.move);
        if (!reply) throw new Error("INVALID_REPLY");
        if (!controller.signal.aborted) play(reply);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [fen, legal, play, retry, thinking]);

  function attempt({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }) {
    if (!enabled || !targetSquare) return false;
    const options = legal.filter(move => move.from === sourceSquare && move.to === targetSquare);
    if (!options.length) {
      setError(board.get(targetSquare as Square)?.color === "w" ? "" : "Ce coup est impossible. Sélectionne une pièce blanche et une case marquée.");
      return false;
    }
    setError("");
    if (options[0].promotion) {
      setPromotion(options);
      return false;
    }
    play(options[0]);
    return true;
  }
  const tap = useTapToMove({ fen, enabled, onMove: attempt });
  const prompt = promptFor(board, moves.length);
  const automatic = moves.length < 4 || board.inCheck();
  const last = moves.at(-1);
  const control = reveal ? replyControl(board, last) : [];
  const marked = Object.fromEntries(control.map(square => [square, { boxShadow: "inset 0 0 0 3px #be123c" }]));
  const status = result ?? (thinking ? failed ? "Réponse indisponible" : "Les Noirs réfléchissent…"
    : board.inCheck() ? "Échec · À toi de jouer" : "À toi de jouer");

  return <section className="grid items-start gap-3 md:grid-cols-[minmax(0,1.3fr)_minmax(270px,1fr)]">
    <div className="mx-auto aspect-square w-full max-w-[min(65dvh,560px)] overflow-hidden rounded-xl">
      <Chessboard options={{
        position: fen, allowDragging: enabled, showAnimations: false, allowDrawingArrows: false,
        canDragPiece: ({ square }) => !!square && legal.some(move => move.from === square),
        onPieceDrop: attempt, onSquareClick: tap.onSquareClick,
        squareStyles: { ...marked, ...(last && { [last.to]: { boxShadow: "inset 0 0 0 3px #fbbf24" } }), ...tap.squareStyles },
        darkSquareStyle: { backgroundColor: "#556988" }, lightSquareStyle: { backgroundColor: "#e1e9fa" },
      }} />
    </div>
    <div className="space-y-3">
      <div className="rounded-2xl border border-teal-900 bg-slate-900 p-3" role="status">
        <div className="flex items-center gap-3">
          <NoxAvatar size="compact" showState={false} />
          <div><p className="text-sm text-teal-200">Nox · {result ? "Partie terminée" : `Coup ${board.moveNumber()}`}</p>
            <h2 className="font-bold">{status}</h2></div>
        </div>
        {moves.slice(-2).map(move => <p key={move.color} className="mt-2 text-sm text-slate-200">
          <strong>{move.color === "w" ? "Toi" : "Ordinateur"}</strong> · {describeMove(move)}
        </p>)}
        {error && <p className="mt-2 text-amber-200">{error}</p>}
        {prompt && (automatic || question) && <p className="mt-2 text-teal-100">{prompt}</p>}
        {prompt && (moves.length === 2 || question) && !board.inCheck() && <>
          <button type="button" className={button + " mt-2"} aria-pressed={reveal} onClick={() => setReveal(!reveal)}>
            {reveal ? "Masquer les cases" : "Vérifier mon idée"}
          </button>
          {reveal && <p className="mt-2 text-sm">Depuis {last?.to}, cette pièce contrôle {control.join(", ")}.
            Les contours rouges montrent sa zone de contrôle, pas forcément des prises possibles.</p>}
        </>}
        {prompt && !automatic && !question && <button className={button + " mt-2"} onClick={() => setQuestion(true)}>Une piste, Nox ?</button>}
        {failed && <button className={button + " mt-2"} onClick={() => { setFailed(false); setRetry(n => n + 1); }}>Réessayer</button>}
      </div>
      {!!promotion.length && <fieldset className="flex flex-wrap gap-2">
        <legend>En quelle pièce transformer ton pion ?</legend>
        {promotion.map(move => <button key={move.lan} className={button} onClick={() => play(move)}>{pieceNames[move.promotion!]}</button>)}
        <button className={button} onClick={() => setPromotion([])}>Annuler</button>
      </fieldset>}
      {enabled && <details>
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-indigo-200">Jouer au clavier ou sans glisser</summary>
        <form className="flex gap-2" onSubmit={event => {
          event.preventDefault();
          const move = legal.find(m => m.lan === new FormData(event.currentTarget).get("move"));
          if (move) play(move);
        }}>
          <select name="move" aria-label="Coup des Blancs" required defaultValue="" className="min-w-0 flex-1 rounded-xl bg-slate-800 p-2">
            <option value="" disabled>Choisis un coup</option>
            {legal.map(move => <option key={move.lan} value={move.lan}>{describeMove(move)}</option>)}
          </select>
          <button className={button}>Jouer</button>
        </form>
      </details>}
    </div>
  </section>;
}
