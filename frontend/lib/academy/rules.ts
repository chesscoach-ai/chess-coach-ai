import { Chess, type Square } from "chess.js";
import type { AcademyLesson } from "./curriculum";

export type AcademyAttempt =
  | { kind: "correct"; fen: string }
  | { kind: "other_legal" | "illegal" };

const isSquare = (value: string): value is Square => /^[a-h][1-8]$/.test(value);

export function evaluateAcademyMove(lesson: AcademyLesson, from: string, to: string): AcademyAttempt {
  if (!isSquare(from) || !isSquare(to)) return { kind: "illegal" };
  try {
    const position = new Chess(lesson.fen);
    const move = position.move({ from, to });
    if (move.from !== lesson.from || move.to !== lesson.to) return { kind: "other_legal" };
    if (lesson.goal === "checkmate" && !position.isCheckmate()) return { kind: "other_legal" };
    return { kind: "correct", fen: position.fen() };
  } catch {
    return { kind: "illegal" };
  }
}

export function academyLegalTargets(lesson: AcademyLesson, from: string): Square[] {
  if (!isSquare(from)) return [];
  return new Chess(lesson.fen).moves({ square: from, verbose: true }).map((move) => move.to);
}

/** Only the local, fixed lesson position is accepted; no custom FEN or live-game input. */
export function canSelectAcademyPiece(lesson: AcademyLesson, square: string): boolean {
  if (!isSquare(square)) return false;
  return new Chess(lesson.fen).get(square)?.color === "w";
}
