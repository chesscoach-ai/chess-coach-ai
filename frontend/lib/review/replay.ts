import { Chess } from "chess.js";
import type { postGameReview } from "./postGame";

export type Moment = Extract<ReturnType<typeof postGameReview>, { state: "moment" }>;
export type ReplayPosition = Pick<Moment, "fen" | "turn" | "solution" | "solutionFen" | "side" | "number" | "pieceName" | "alternative" | "arrow">;

// Each attempt starts from the reviewed position, never the live game.
export function replayMove(moment: ReplayPosition, from: string, to: string, promotion?: string) {
  try {
    const board = new Chess(moment.fen);
    if (board.isGameOver() || board.turn() !== moment.turn) return { kind: "stale" } as const;
    const legal = board.moves({ verbose: true });
    if (!legal.some(move => move.lan === moment.solution && move.after === moment.solutionFen)) return { kind: "stale" } as const;
    const choices = legal.filter(move => move.from === from && move.to === to);
    if (choices.length > 1 && !promotion) return { kind: "promotion" } as const;
    const move = choices.find(move => move.promotion === promotion);
    if (!move) return { kind: "illegal" } as const;
    if (move.lan !== moment.solution) return { kind: "other" } as const;
    return { kind: "verified", fen: move.after } as const;
  } catch {
    return { kind: "stale" } as const;
  }
}

export function replaySolution(moment: ReplayPosition) {
  const { solution } = moment;
  const result = replayMove(moment, solution.slice(0, 2), solution.slice(2, 4), solution[4]);
  return result.kind === "verified" ? result.fen : null;
}
