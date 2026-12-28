import { Chess, SQUARES, type Move } from "chess.js";

export type Step = { from: string; to: string; promotion?: string | null };

// Only replay moves from the initial position. Preserve repetitions for draw detection.
export function practicePosition(line: Step[]) {
  const board = new Chess();
  const moves = line.map(({ from, to, promotion }) => board.move({ from, to, promotion: promotion ?? undefined }));
  return { board, moves };
}

export function matchStep(legal: Move[], step: Step) {
  return legal.find(move => move.from === step.from && move.to === step.to &&
    move.promotion === (step.promotion ?? undefined));
}

export function outcome(board: Chess) {
  if (board.isCheckmate()) return board.turn() === "b" ? "Échec et mat. Tu as gagné !" : "Échec et mat. Les Noirs gagnent.";
  if (board.isStalemate()) return "Partie nulle par pat. Aucun coup légal, sans échec.";
  if (board.isThreefoldRepetition()) return "Partie nulle par répétition.";
  if (board.isInsufficientMaterial()) return "Partie nulle. Il ne reste pas assez de matériel pour un mat.";
  if (board.isDraw()) return "Partie nulle par la règle des cinquante coups.";
  return null;
}

export function promptFor(board: Chess, ply: number) {
  if (board.isGameOver() || board.turn() !== "w") return null;
  if (board.inCheck()) return "Ton roi est en échec. Peux-tu le déplacer, prendre la pièce qui l’attaque ou bloquer l’attaque ?";
  if (!ply) return "Touche un pion puis un point pour avancer. Les pions devant le roi et la dame peuvent occuper le centre.";
  if (ply === 2) return "Regarde la pièce que les Noirs viennent de déplacer. Quelles cases attaque-t-elle maintenant ?";
  if (ply < 8) return "Un cavalier ou un fou peut-il quitter sa case de départ et viser le centre ?";
  return "Avant de jouer, imagine la réponse adverse. Ta pièce sera-t-elle protégée sur sa nouvelle case ?";
}

// Geometric control includes defended friendly pieces. It is not a list of legal captures.
export function replyControl(board: Chess, last?: Move) {
  if (!last || last.color !== "b" || last.after !== board.fen() || board.isGameOver()) return [];
  return SQUARES.filter(square => board.attackers(square, "b").includes(last.to));
}
