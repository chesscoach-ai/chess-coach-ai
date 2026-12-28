import { changedPlayer } from "@/lib/nox/playerScope";
import { getAuthenticatedPlayer } from "@/lib/multiplayer/playerSession";
import { getNoxProgression } from "@/lib/nox/progressionStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const player = await getAuthenticatedPlayer();
  if (changedPlayer(request, player?.id)) return new Response(null, { status: 412 });
  return Response.json(await getNoxProgression(player), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
