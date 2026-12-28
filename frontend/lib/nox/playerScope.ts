import { createHmac } from "node:crypto";

// Keep the Academy's existing namespace and local progress keys.
export function playerScope(id?: string) {
  if (!id) return "guest";
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  return secret ? createHmac("sha256", secret).update("nox:academy:v1:" + id).digest("hex") : null;
}

// The session still authorizes each request. This precondition rejects stale tabs.
export function changedPlayer(request: Request, id?: string) {
  const expected = request.headers.get("X-Nox-Scope");
  return expected !== null && expected !== playerScope(id);
}
