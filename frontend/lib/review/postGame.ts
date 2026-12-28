import { Chess, type Move, type Square } from "chess.js";
import type { ChessMoveData } from "@/hooks/useChessGame";
import type { MoveReviewResponse as Review } from "@/services/api/ApiService";
import { buildCriticalPositions, type AnalysisMoveLike } from "./buildCriticalPositions";

export const reviewLimit = 600; // Same half-move ceiling as learning/sessions.
type Side = "white" | "black";
export const pieceNames = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };
const uci = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const grades = new Set(["excellent", "good", "inaccuracy", "mistake", "blunder"]);

export function matchesReview(move: ChessMoveData, review: Review) {
  return review.played_move === move.uci && review.played_move_san === move.san &&
    uci.test(review.best_move) && grades.has(review.classification) &&
    [review.evaluation_before, review.evaluation_after, review.evaluation_loss].every(Number.isFinite) &&
    review.evaluation_loss >= 0 &&
    [review.evaluation_before_type, review.evaluation_after_type].every(t => t === "centipawn" || t === "mate");
}

export function describeMove(move: Move) {
  const path = `${pieceNames[move.piece]} de ${move.from} à ${move.to}`;
  if (move.isKingsideCastle() || move.isQueensideCastle()) {
    return `${move.isKingsideCastle() ? "Petit" : "Grand"} roque · ${path}`;
  }
  const action = move.captured ? `, prise de la pièce adverse (${pieceNames[move.captured]})` : "";
  const promotion = move.promotion ? `, promotion en ${pieceNames[move.promotion]}` : "";
  const check = move.san.endsWith("#") ? ", échec et mat" : move.san.endsWith("+") ? ", échec" : "";
  return path + action + promotion + check;
}

function verifyAlternative(move: ChessMoveData, review: Review) {
  try {
    const board = new Chess(move.fenBefore);
    const played = board.move(move.uci);
    if (played.after !== move.fenAfter || played.san !== move.san) return null;
    board.undo();
    const best = board.move(review.best_move);
    if (best.san !== review.best_move_san || best.lan === played.lan ||
        review.best_variation_uci?.[0] !== best.lan) return null;
    return {
      played: describeMove(played), alternative: describeMove(best),
      solution: best.lan, solutionFen: best.after, turn: best.color, pieceName: pieceNames[best.piece],
      arrow: { from: best.from as Square, to: best.to as Square },
      castle: best.isKingsideCastle() || best.isQueensideCastle(),
      pawnCapture: best.piece === "p" && Boolean(best.captured),
    };
  } catch {
    return null;
  }
}

// /move-review already scores both positions from the mover's perspective.
// A mate distance is never comparable to a value in pawns.
export function postGameReview(moves: ChessMoveData[], reviews: Record<number, Review>, side?: Side) {
  if (moves.length > reviewLimit) return { state: "limit" } as const;
  if (moves.length < 6) return { state: "short" } as const;
  const candidates: AnalysisMoveLike[] = [];
  let mateIndex: number | undefined;
  for (const [index, move] of moves.entries()) {
    const review = reviews[index];
    if (!review || !matchesReview(move, review)) return { state: "partial" } as const;
    const mover = move.fenBefore.split(" ")[1] === "b" ? "black" : "white";
    if (side && side !== mover) continue;
    if (review.is_best_move || !["mistake", "blunder"].includes(review.classification)) continue;
    if (review.evaluation_before_type === "mate") continue;
    if (review.evaluation_after_type === "mate") {
      if (review.evaluation_after < 0 && review.evaluation_loss > 0) mateIndex ??= index;
      continue;
    }
    const loss = review.evaluation_before - review.evaluation_after;
    if (loss <= 0 || Math.abs(loss - review.evaluation_loss) > 0.011) continue;
    candidates.push({
      ply: index + 1, fenBefore: move.fenBefore, playedMoveUci: move.uci,
      bestMoveUci: review.best_move, classification: review.classification,
      evaluationLossCp: Math.round(review.evaluation_loss * 100),
    });
  }
  const [largest] = buildCriticalPositions(candidates);
  if (mateIndex === undefined && !largest) return { state: "none" } as const;
  const index = mateIndex ?? largest.ply - 1;
  const move = moves[index];
  const review = reviews[index];
  const facts = verifyAlternative(move, review);
  if (!facts) return { state: "partial" } as const;
  const [, turn, , , , number] = move.fenBefore.split(" ");
  const allowsMate = mateIndex !== undefined;
  return {
    state: "moment", index, fen: move.fenBefore, ...facts,
    side: turn === "b" ? "Noirs" : "Blancs", number,
    grade: review.classification === "blunder" ? "Gaffe" : "Erreur",
    before: review.evaluation_before, after: review.evaluation_after,
    loss: allowsMate ? null : review.evaluation_loss,
    concept: allowsMate || facts.castle ? "king_safety" : facts.pawnCapture ? "material" : null,
  } as const;
}
