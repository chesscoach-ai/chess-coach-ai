import { Chess } from "chess.js";
import type { OnlineGame } from "@/lib/multiplayer/types";
import { describeMove, pieceNames } from "./postGame";
import type { ReplayPosition } from "./replay";

export type SavedMoment = {
  version: 1;
  fen: string;
  played: string;
  solution: string;
  savedAt: number;
};

export const limit = 20;
export const retention = 90 * 86400000;

export function restoreMoment(item: SavedMoment): ReplayPosition | null {
  try {
    if (item.version !== 1 || item.played === item.solution) return null;
    const board = new Chess(item.fen);
    if (board.isGameOver()) return null;
    const moves = board.moves({ verbose: true });
    const best = moves.find(m => m.lan === item.solution);
    if (!best || !moves.some(m => m.lan === item.played)) return null;
    return {
      fen: item.fen, turn: best.color, side: best.color === "w" ? "Blancs" : "Noirs",
      number: item.fen.split(" ")[5], pieceName: pieceNames[best.piece],
      solution: best.lan, solutionFen: best.after, alternative: describeMove(best),
      arrow: { from: best.from, to: best.to },
    };
  } catch { return null; }
}

export function belongsToGame(game: Pick<OnlineGame, "status" | "youAre" | "moves">, item: SavedMoment) {
  if (game.status !== "finished" || game.moves.length < 6 || !restoreMoment(item)) return false;
  const board = new Chess();
  for (const { uci } of game.moves) {
    if (board.fen() === item.fen) {
      return (board.turn() === "w" ? "white" : "black") === game.youAre && item.played === uci;
    }
    board.move(uci);
  }
  return false;
}

export function currentMoments(items: SavedMoment[], now: number) {
  return items.filter(item => item.savedAt <= now && now - item.savedAt < retention && restoreMoment(item));
}

export function sameMoment(a: SavedMoment, b: Pick<SavedMoment, "fen" | "solution" | "played">) {
  return a.fen === b.fen && a.solution === b.solution && a.played === b.played;
}
