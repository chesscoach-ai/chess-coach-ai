import { Chess } from "chess.js";
import { describe, expect, it, vi } from "vitest";
import { belongsToGame, currentMoments, restoreMoment, retention, sameMoment, type SavedMoment } from "./saved";
import { replayMove } from "./replay";
import { receipt } from "./receipt";

vi.mock("server-only", () => ({}));

const board = new Chess();
const moves = "e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#".split(" ").map(san => {
  const move = board.move(san);
  return { san, uci: move.lan, from: move.from, to: move.to, playedAt: "" };
});
const game = { status: "finished", youAre: "black", moves } as const;
const item: SavedMoment = {
  fen: board.history({ verbose: true })[5].before,
  played: "g8f6", solution: "g7g6", version: 1, savedAt: 100,
};

describe("moments gardés", () => {
  it("retrouve le coup dans une partie terminée du bon camp", () => {
    expect(belongsToGame(game, item)).toBe(true);
    expect(belongsToGame({ ...game, youAre: "white" }, item)).toBe(false);
    expect(belongsToGame({ ...game, status: "active" }, item)).toBe(false);
    expect(belongsToGame(game, { ...item, played: "a7a5" })).toBe(false);
  });

  it("rejette un coup impossible, identique ou un plateau corrompu", () => {
    for (const fields of [{ fen: "invalid" }, { played: "g7g6" }, { solution: "g7g3" }]) {
      expect(restoreMoment({ ...item, ...fields })).toBeNull();
    }
  });

  it("réutilise le rejeu noir sans créer de note", () => {
    const restored = restoreMoment(item)!;
    expect(restored.side).toBe("Noirs");
    expect(replayMove(restored, "g7", "g6").kind).toBe("verified");
    expect(replayMove(restored, "g8", "f6").kind).toBe("other");
  });

  it("déduplique sans prolonger les 90 jours", () => {
    const again = { ...item, savedAt: 300 };
    expect(sameMoment(item, again)).toBe(true);
    expect(currentMoments([item, again], 100 + retention)).toEqual([again]);
  });

  it("lie le justificatif au compte, à la partie et au coup moteur", () => {
    vi.stubEnv("AUTH_SECRET", "synthetic-only");
    try {
      const sign = (p: string, g: string, move: string) => receipt(p, g, item.fen, item.played, move);
      const original = sign("one", "game", item.solution);
      expect(sign("two", "game", item.solution)).not.toBe(original);
      expect(sign("one", "other", item.solution)).not.toBe(original);
      expect(sign("one", "game", "a7a5")).not.toBe(original);
    } finally { vi.unstubAllEnvs(); }
  });
});
