import { Chess } from "chess.js";
import { beforeEach, expect, it, vi } from "vitest";

const { active, engine } = vi.hoisted(() => ({ active: vi.fn(), engine: vi.fn() }));
vi.mock("@/lib/multiplayer/gameStore", () => ({ hasActiveCompetitiveGame: active }));
vi.mock("@/lib/multiplayer/playerSession", () => ({ getAuthenticatedPlayer: async () => ({ id: "local" }) }));
vi.mock("@/lib/api/backendServer", () => ({ fetchBackend: engine }));
import { POST } from "@/app/api/ai-move/route";

function request() {
  const board = new Chess();
  board.move("e4");
  return new Request("http://localhost/api/ai-move", { method: "POST",
    body: JSON.stringify({ fen: board.fen(), levelId: "beginner", personaId: "balanced" }) });
}

beforeEach(() => {
  active.mockReset();
  engine.mockReset().mockResolvedValue(Response.json({ top_moves: [
    { rank: 1, move: "e7e5", from_square: "e7", to_square: "e5", strategic_ideas: [] },
  ] }));
});

it("refuse avant le calcul si une partie humaine est active", async () => {
  active.mockResolvedValue(true);
  expect((await POST(request())).status).toBe(409);
  expect(engine).not.toHaveBeenCalled();
});

it("retient le coup si une partie démarre pendant le calcul", async () => {
  active.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const response = await POST(request());
  expect(engine).toHaveBeenCalledOnce();
  expect(response.status).toBe(409);
  expect(await response.json()).not.toHaveProperty("move");
});

it("retourne le coup légal pendant l’entraînement autorisé", async () => {
  active.mockResolvedValue(false);
  expect((await (await POST(request())).json()).move.san).toBe("e5");
});
