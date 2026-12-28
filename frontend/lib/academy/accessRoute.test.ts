import { beforeEach, describe, expect, it, vi } from "vitest";

const { getAcademyAccess } = vi.hoisted(() => ({ getAcademyAccess: vi.fn() }));
vi.mock("@/lib/academy/access", () => ({ getAcademyAccess }));
import { GET } from "@/app/api/academy/access/route";

describe("Academy access route", () => {
  beforeEach(() => getAcademyAccess.mockReset());

  it("allows a visitor without introducing user data", async () => {
    getAcademyAccess.mockResolvedValue({ allowed: true, authenticated: false, scope: "guest" });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ allowed: true, authenticated: false, scope: "guest" });
  });

  it("blocks competitive play and fails closed if access cannot be checked", async () => {
    getAcademyAccess.mockResolvedValueOnce({ allowed: false, authenticated: true, scope: null });
    expect((await GET()).status).toBe(409);
    getAcademyAccess.mockRejectedValueOnce(new Error("Unavailable"));
    expect((await GET()).status).toBe(503);
  });
});
