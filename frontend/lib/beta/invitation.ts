import { createHash } from "node:crypto";
import { decode, encode } from "next-auth/jwt";

export const cookieName = "__Host-nox-beta";
export const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };
export type Gate = { origin: string; secret: string; invites: Map<string, number> };

export function gate(env = process.env): Gate | "off" | "invalid" {
  // Only the isolated preview launcher opts into unrestricted local access.
  // Never infer this from request headers or a missing invitation list.
  if (env.NOX_LOCAL_PREVIEW !== undefined) {
    if (env.NOX_LOCAL_PREVIEW !== "loopback" || env.NOX_BETA_INVITES !== undefined ||
        env.DATABASE_URL !== "" || env.NOX_AI_ENABLED !== "false" ||
        env.KNIGHTLY_CHECKOUT_ENABLED !== "false") return "invalid";
    try {
      const url = new URL(env.AUTH_URL ?? "");
      return url.origin === env.AUTH_URL && url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname) ? "off" : "invalid";
    } catch { return "invalid"; }
  }
  if (!env.NOX_BETA_INVITES) return "invalid";
  try {
    const url = new URL(env.AUTH_URL ?? "");
    const secret = env.AUTH_SECRET;
    if (!secret || secret.length < 32 || url.origin !== env.AUTH_URL ||
        (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost"))) return "invalid";
    const invites = new Map<string, number>();
    for (const entry of env.NOX_BETA_INVITES.split(",")) {
      if (!/^[0-9a-f]{64}:[0-9]{10}$/.test(entry)) return "invalid";
      const [id, expiry] = entry.split(":");
      if (invites.has(id)) return "invalid";
      invites.set(id, Number(expiry));
    }
    if (![...invites.values()].some(expiry => expiry > now())) return "invalid";
    return { origin: url.origin, secret, invites };
  } catch { return "invalid"; }
}

const now = () => Math.floor(Date.now() / 1000);

export async function redeem(config: Gate, code: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) return null;
  const id = createHash("sha256").update(code).digest("hex");
  const maxAge = Math.min(86400, (config.invites.get(id) ?? 0) - now());
  if (maxAge <= 0) return null;
  const value = await encode({ token: { sub: id, aud: config.origin }, salt: cookieName, secret: config.secret, maxAge });
  return { value, maxAge };
}

export async function admitted(config: Gate, token?: string) {
  if (!token) return false;
  try {
    const data = await decode({ token, secret: config.secret, salt: cookieName });
    return !!data?.sub && data.aud === config.origin && (data.exp ?? 0) > now() && (config.invites.get(data.sub) ?? 0) > now();
  } catch { return false; }
}
