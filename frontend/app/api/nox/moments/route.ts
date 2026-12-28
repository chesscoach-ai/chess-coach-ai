import { z } from "zod";
import { getAcademyAccess } from "@/lib/academy/access";
import { getAuthenticatedPlayer } from "@/lib/multiplayer/playerSession";
import { getOnlineGame, hasActiveCompetitiveGame } from "@/lib/multiplayer/gameStore";
import { localMoments } from "@/lib/nox/memoryStore";
import { localMomentsEnabled, receipt } from "@/lib/review/receipt";
import { belongsToGame, type SavedMoment } from "@/lib/review/saved";

const move = z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/);
const add = z.object({
  consent: z.literal(true), gameId: z.string().min(1).max(100),
  fen: z.string().max(120), played: move, solution: move, proof: z.string().length(64),
}).strict();
const remove = z.object({ remove: z.union([z.literal("all"), z.number().int().positive()]) }).strict();
const reject = (status: number) => new Response(null, { status });

async function handle(request: Request) {
  if (!localMomentsEnabled()) return reject(404);
  try {
    const player = await getAuthenticatedPlayer();
    if (!player) return reject(401);
    const access = await getAcademyAccess();
    if (!access.scope || request.headers.get("X-Nox-Scope") !== access.scope) return reject(412);
    if (!access.allowed) return reject(409);
    let change;
    if (request.method === "POST") {
      const parsed = add.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return reject(400);
      const { gameId, fen, played, solution, proof } = parsed.data;
      if (proof !== receipt(player.id, gameId, fen, played, solution)) return reject(403);
      const game = await getOnlineGame(gameId, player);
      const item: SavedMoment = { version: 1, savedAt: Date.now(), fen, played, solution };
      if (!belongsToGame(game, item)) return reject(403);
      change = { add: item };
    } else if (request.method === "DELETE") {
      const parsed = remove.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return reject(400);
      change = parsed.data;
    }
    if (change && await hasActiveCompetitiveGame(player.id)) return reject(409);
    const items = await localMoments(player.id, change);
    if (await hasActiveCompetitiveGame(player.id)) return reject(409);
    return Response.json(items, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return reject(error instanceof Error && error.message === "FULL" ? 422 : 503);
  }
}

export { handle as GET, handle as POST, handle as DELETE };
