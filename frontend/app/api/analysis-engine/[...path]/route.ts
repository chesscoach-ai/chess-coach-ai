import { localMomentsEnabled, withReceipt } from "@/lib/review/receipt";
import { billingErrorResponse } from "@/lib/billing/apiResponse";
import { getAnalysisEntitlement } from "@/lib/billing/subscriptionStore";
import { getAuthenticatedPlayer } from "@/lib/multiplayer/playerSession";
import { hasActiveCompetitiveGame } from "@/lib/multiplayer/gameStore";
import { canAccessGameReview } from "@/lib/billing/gameReviewStore";
import {
  fetchBackend,
} from "@/lib/api/backendServer";

export const runtime = "nodejs";

const allowedPaths = new Set([
  "analysis",
  "move-review",
  "coach/explain",
  "nox/respond",
]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  try {
    const player = await getAuthenticatedPlayer();
    if (player && await hasActiveCompetitiveGame(player.id)) {
      throw new Error("FAIR_PLAY_RESTRICTED");
    }
    const entitlement = await getAnalysisEntitlement(player?.id ?? null);
    const gameReviewId =
      request.headers.get(
        "X-Game-Review-Id",
      );
    const hasReviewAccess =
      player &&
      gameReviewId
        ? await canAccessGameReview(
            player.id,
            gameReviewId,
            entitlement.hasAccess,
          )
        : false;
    if (
      !entitlement.hasAccess &&
      !hasReviewAccess
    ) {
      throw new Error(player ? "SUBSCRIPTION_REQUIRED" : "AUTH_REQUIRED");
    }
    const { path } = await params;
    const endpoint = path.join("/");
    if (!allowedPaths.has(endpoint)) {
      return Response.json({ detail: "Route d’analyse inconnue." }, { status: 404 });
    }

    const body = await request.text();
    const response = await fetchBackend(`/${endpoint}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body,
    });
    // A match may have started while Stockfish was calculating.
    if (player && await hasActiveCompetitiveGame(player.id)) {
      throw new Error("FAIR_PLAY_RESTRICTED");
    }
    if (localMomentsEnabled() && player && gameReviewId && endpoint === "move-review" && response.ok) {
      return Response.json(withReceipt(player.id, gameReviewId, body, await response.json()), {
        headers: { "Cache-Control": "no-store" },
      });
    }
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return billingErrorResponse(error);
  }
}
