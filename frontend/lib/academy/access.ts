import "server-only";
import { createHmac } from "node:crypto";
import { getAuthenticatedPlayer } from "@/lib/multiplayer/playerSession";
import { hasActiveCompetitiveGame } from "@/lib/multiplayer/gameStore";

export type AcademyAccess = { allowed: boolean; authenticated: boolean; scope: string | null };

export async function getAcademyAccess(): Promise<AcademyAccess> {
  const player = await getAuthenticatedPlayer();
  if (!player) return { allowed: true, authenticated: false, scope: "guest" };
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  const scope = secret ? createHmac("sha256", secret).update("nox:academy:v1:" + player.id).digest("hex") : null;
  return { allowed: !(await hasActiveCompetitiveGame(player.id)), authenticated: true, scope };
}
