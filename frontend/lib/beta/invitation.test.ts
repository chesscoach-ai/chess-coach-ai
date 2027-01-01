import { createHash, randomBytes } from "node:crypto";
import { expect, it } from "vitest";
import { admitted, gate, redeem } from "./invitation";

const code = randomBytes(32).toString("base64url");
const id = createHash("sha256").update(code).digest("hex");
const env = { ...process.env, NOX_LOCAL_PREVIEW: undefined, AUTH_URL: "https://example.test", AUTH_SECRET: randomBytes(32).toString("hex") };
const expires = Math.floor(Date.now() / 1000) + 172800;

it("requires a valid configuration whenever the invitation setting exists", () => {
  expect(gate({ ...env, NOX_BETA_INVITES: undefined })).toBe("invalid");
  for (const value of ["", "oops", id, id + ":0", id + ":" + expires + "," + id + ":" + expires]) {
    expect(gate({ ...env, NOX_BETA_INVITES: value })).toBe("invalid");
  }
  expect(gate({ ...env, AUTH_URL: "http://example.test", NOX_BETA_INVITES: id + ":" + expires })).toBe("invalid");
});

it("limits a session to a day and respects revocation and expiry", async () => {
  const config = gate({ ...env, NOX_BETA_INVITES: id + ":" + expires });
  if (typeof config === "string") throw new Error("Missing test config");
  expect(await redeem(config, "a".repeat(43))).toBeNull();
  const session = await redeem(config, code);
  expect(session?.maxAge).toBe(86400);
  expect(await admitted(config, session?.value)).toBe(true);
  expect(await admitted({ ...config, origin: "https://other.test" }, session?.value)).toBe(false);
  expect(await admitted(config, "invalid")).toBe(false);
  config.invites.set(id, expires - 200000);
  expect(await redeem(config, code)).toBeNull();
  expect(await admitted(config, session?.value)).toBe(false);
  config.invites.clear();
  expect(await admitted(config, session?.value)).toBe(false);
});

it("only allows the explicit isolated loopback profile", () => {
  const local = { ...env, NOX_BETA_INVITES: undefined, AUTH_URL: "http://localhost:3000",
    DATABASE_URL: "", NOX_AI_ENABLED: "false", KNIGHTLY_CHECKOUT_ENABLED: "false", NOX_LOCAL_PREVIEW: "loopback" };
  expect(gate(local)).toBe("off");
  for (const change of [{ AUTH_URL: "https://example.test" }, { AUTH_URL: "http://localhost.example.test" },
    { NOX_LOCAL_PREVIEW: undefined }, { NOX_LOCAL_PREVIEW: "true" }, { NOX_BETA_INVITES: "" },
    { DATABASE_URL: "configured" }, { NOX_AI_ENABLED: "true" }, { KNIGHTLY_CHECKOUT_ENABLED: "true" }]) {
    expect(gate({ ...local, ...change })).toBe("invalid");
  }
  expect(gate({ ...env, NOX_BETA_INVITES: id + ":" + (expires - 200000) })).toBe("invalid");
});
