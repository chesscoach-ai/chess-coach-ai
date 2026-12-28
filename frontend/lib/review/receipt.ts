import "server-only";
import { createHmac } from "node:crypto";
import type { MoveReviewResponse } from "@/services/api/ApiService";

export const localMomentsEnabled = () =>
  process.env.NODE_ENV === "development" && !process.env.DATABASE_URL && Boolean(process.env.AUTH_SECRET);

// Bind the original engine answer to this player and game without logging or caching it.
export function receipt(player: string, game: string, fen: string, played: string, solution: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!)
    .update(JSON.stringify(["nox-moment-v1", player, game, fen, played, solution])).digest("hex");
}

export function withReceipt(player: string, game: string, body: string, review: MoveReviewResponse) {
  const { fen_before, played_move } = JSON.parse(body);
  if (!["mistake", "blunder"].includes(review.classification) || review.is_best_move ||
      review.played_move !== played_move || review.best_variation_uci?.[0] !== review.best_move) return review;
  return { ...review, momentReceipt: receipt(player, game, fen_before, played_move, review.best_move) };
}
