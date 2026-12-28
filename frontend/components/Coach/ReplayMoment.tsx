"use client";

import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import { ReviewIdentity } from "@/components/Analysis/AnalysisAccess";
import { replayMove, replaySolution, type ReplayPosition } from "@/lib/review/replay";

const action = "min-h-11 rounded-xl bg-slate-800 px-3 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-teal-300";
const primary = action + " bg-indigo-600 hover:bg-indigo-500";

type ReplayOptions = { label?: string; onVerified?: () => void };

export default function ReplayMoment({ moment, ...options }: { moment: ReplayPosition } & ReplayOptions) {
  const identity = useContext(ReviewIdentity);
  const solvedFen = useMemo(() => replaySolution(moment), [moment]);
  if (!identity || !solvedFen) return null;
  return <Launcher {...options} key={identity} identity={identity} moment={moment} solvedFen={solvedFen} />;
}

type Challenge = ReplayOptions & { moment: ReplayPosition; solvedFen: string };

function Launcher({ identity, label = "Rejouer ce moment", ...challenge }: Challenge & { identity: string }) {
  const [status, setStatus] = useState<"idle" | "checking" | "open" | "denied">("idle");
  const button = useRef<HTMLButtonElement>(null);

  async function launch() {
    setStatus("checking");
    try {
      const response = await fetch("/api/academy/access", { cache: "no-store", signal: AbortSignal.timeout(4000) });
      const access = await response.json();
      if (response.ok && access.allowed === true && access.scope && !document.hidden &&
          JSON.stringify([access.authenticated, access.scope]) === identity) {
        setStatus("open");
        return;
      }
    } catch {
      // Fail closed when the current player or competitive status cannot be verified.
    }
    setStatus("denied");
  }

  return <>
    <button ref={button} type="button" className={primary + " mt-2 w-full"} onClick={launch} disabled={status === "checking"}>
      {status === "checking" ? "Vérification…" : label}
    </button>
    {status === "denied" && <p role="alert">Accès non confirmé. Vérifie ta connexion et termine toute partie en ligne.</p>}
    {status === "open" && <ReplayDialog {...challenge} close={() => {
      setStatus("idle");
      button.current?.focus();
    }} />}
  </>;
}

function ReplayDialog({ moment, solvedFen, close, onVerified }: Challenge & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return <dialog ref={dialog} aria-labelledby="replay-title" onCancel={close}
    className="fixed inset-0 m-auto max-h-[98dvh] w-[min(98vw,620px)] max-w-none overscroll-contain rounded-2xl border border-slate-700 bg-gray-950 p-3 text-slate-100 backdrop:bg-slate-950/95">
    <div className="flex items-center justify-between gap-2">
      <h2 id="replay-title" className="font-bold text-teal-300">À toi de jouer</h2>
      <button className={action} onClick={close}>Retour à la revue</button>
    </div>
    <Attempt onVerified={onVerified} key={round} moment={moment} solvedFen={solvedFen} reset={() => setRound(n => n + 1)} />
  </dialog>;
}

function Attempt({ moment, solvedFen, reset, onVerified }: Challenge & { reset: () => void }) {
  const board = useMemo(() => new Chess(moment.fen), [moment.fen]);
  const [selected, select] = useState<string | null>(null);
  const [end, setEnd] = useState<"found" | "shown" | null>(null);
  const [promotion, promote] = useState<[string, string] | null>(null);
  const [message, say] = useState("Touche une pièce puis sa destination, ou fais-la glisser.");
  const [input, setInput] = useState("");
  const playable = !end && !promotion;
  const owns = (square: string) => board.get(square as Square)?.color === moment.turn;

  function attempt(from: string, to: string, piece?: string) {
    const result = replayMove(moment, from, to, piece);
    select(null);
    promote(null);
    if (result.kind === "promotion") {
      promote([from, to]);
      say("Choisis la pièce de promotion.");
    } else if (result.kind === "verified") {
      setEnd("found");
      onVerified?.();
    } else if (result.kind === "other") {
      say(`${from} → ${to} est légal. La revue propose un autre coup. Essaie encore.`);
    } else if (result.kind === "illegal") {
      say(`Coup illégal de ${from} à ${to}. Essaie une autre case.`);
    } else say("Position indisponible. Reviens à la revue.");
    return result.kind === "verified";
  }

  function tap(square: string) {
    if (!playable) return;
    if (selected === square) select(null);
    else if (owns(square)) {
      select(square);
      say(`Départ en ${square}. Choisis où aller.`);
    } else if (selected) attempt(selected, square);
    else say("Choisis d’abord une pièce de ton camp.");
  }

  return <div className="mt-2 space-y-2 text-sm">
    <p className="text-center"><strong>{moment.side} · Coup {moment.number}</strong> — Trouve le coup proposé par Nox.</p>
    <div className="mx-auto aspect-square w-full max-w-[min(55dvh,520px)] overflow-hidden rounded-xl">
      <Chessboard options={{
        id: "replay-board", position: end ? solvedFen : moment.fen,
        boardOrientation: moment.turn === "b" ? "black" : "white",
        allowDrawingArrows: false, showAnimations: false, allowDragging: playable,
        canDragPiece: ({ square }) => !!square && owns(square),
        onSquareClick: ({ square }) => tap(square),
        onPieceDrop: ({ sourceSquare, targetSquare }) => !!targetSquare && playable && attempt(sourceSquare, targetSquare),
        squareStyles: selected ? { [selected]: { backgroundColor: "#fbbf24" } } : {},
        darkSquareStyle: { backgroundColor: "#556988" }, lightSquareStyle: { backgroundColor: "#e1e9fa" },
        darkSquareNotationStyle: { color: "white" }, lightSquareNotationStyle: { color: "#223456" },
        arrows: end ? [{ startSquare: moment.arrow.from, endSquare: moment.arrow.to, color: "#4f46e5bb" }] : [],
      }} />
    </div>
    <p role="status" className="min-h-14 rounded-xl bg-slate-900 p-2 text-center">
      {end ? <><strong className="text-teal-300">{end === "found" ? "Coup vérifié !" : "Solution montrée"}</strong> · {moment.alternative}.</> : message}
    </p>
    {promotion && <div className="flex flex-wrap gap-1">
      {Object.entries({ q: "Dame", r: "Tour", b: "Fou", n: "Cavalier" }).map(([piece, label]) =>
        <button key={piece} className={action} onClick={() => attempt(...promotion, piece)}>{label}</button>)}
    </div>}
    <div className="flex flex-wrap justify-center gap-2">
      {playable && <>
        <button className={action} onClick={() => say(`Indice · Pièce à jouer — ${moment.pieceName}.`)}>Indice</button>
        <button className={action} onClick={() => { select(null); setEnd("shown"); }}>Voir la solution</button>
      </>}
      <button className={end ? primary : action} onClick={reset}>Recommencer</button>
    </div>
    {playable && <form className="flex items-center justify-center gap-2" onSubmit={event => {
      event.preventDefault();
      const move = input.toLowerCase().replace(/\s/g, "");
      if (!/^[a-h][1-8][a-h][1-8]$/.test(move)) return say("Écris la case de départ puis celle d’arrivée (lettre et chiffre).");
      attempt(move.slice(0, 2), move.slice(2));
      setInput("");
    }}>
      <label htmlFor="replay-input">Au clavier</label>
      <input id="replay-input" className="min-h-11 w-24 rounded-lg border border-slate-500 px-2 text-base" placeholder="De → à" autoComplete="off" value={input} onChange={event => setInput(event.target.value)} />
      <button className={action}>Jouer</button>
    </form>}
  </div>;
}
