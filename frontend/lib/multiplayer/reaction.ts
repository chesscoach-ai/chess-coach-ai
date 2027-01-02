import type { GameResult, PlayerColor } from "./types";

export function reaction(result: GameResult | null, side?: PlayerColor) {
  if (!result) return "neutral";
  if (result === "1/2-1/2") return "draw";
  if (!side) return "shared";
  return (result === "1-0") === (side === "white") ? "win" : "loss";
}
