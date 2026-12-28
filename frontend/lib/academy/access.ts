import "server-only";
import { playerScope } from "@/lib/nox/playerScope";
import { getAuthenticatedPlayer } from "@/lib/multiplayer/playerSession";
import { hasActiveCompetitiveGame } from "@/lib/multiplayer/gameStore";

export type AcademyAccess = { allowed: boolean; authenticated: boolean; scope: string | null };

export async function getAcademyAccess(): Promise<AcademyAccess> {
  const player = await getAuthenticatedPlayer();
  if (!player) return { allowed: true, authenticated: false, scope: "guest" };
  const scope = playerScope(player.id);
  return { allowed: !(await hasActiveCompetitiveGame(player.id)), authenticated: true, scope };
}
