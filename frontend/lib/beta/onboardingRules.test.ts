import { describe, expect, it } from "vitest";
import { NOX_START_OPTIONS, shouldShowNoxOnboarding } from "@/lib/beta/onboardingRules";

describe("Nox : première visite", () => {
  const params = (query = "") => new URLSearchParams(query);
  it("shows once for a fresh visitor and never forces a returning visitor", () => {
    expect(shouldShowNoxOnboarding(params(), false, "production")).toBe(true);
    expect(shouldShowNoxOnboarding(params(), true, "production")).toBe(false);
  });
  it("does not interrupt explicit destinations or invitation links", () => {
    for (const query of ["mode=analysis", "kind=ai", "focus=daily-session", "invite=ABC123"]) {
      expect(shouldShowNoxOnboarding(params(query), false, "production")).toBe(false);
    }
  });
  it("allows the explicit DEV preview without resetting storage", () => {
    expect(shouldShowNoxOnboarding(params("onboarding=1"), true, "development")).toBe(true);
    expect(shouldShowNoxOnboarding(params("onboarding=1"), true, "production")).toBe(false);
    expect(shouldShowNoxOnboarding(params("onboarding=1&ritualPreview=first_visit"), false, "development")).toBe(false);
  });
  it("offers real existing destinations without a sign-in redirect", () => {
    expect(NOX_START_OPTIONS.map(({ id, href }) => [id, href])).toEqual([
      ["first", "/academy?start=first"],
      ["learn", "/academy"],
      ["play", "/?mode=multiplayer&kind=ai"],
    ]);
  });
});
