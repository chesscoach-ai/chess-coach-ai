import { describe, expect, it } from "vitest";
import { guideReply, bubbleKey } from "./guide";
import { ACADEMY_LESSONS as lessons } from "./curriculum";
import { emptyAcademyProgress } from "./progress";

describe("Nox dans l’Académie", () => {
  it("oriente un débutant vers le pion, sans inventer de révision", () => {
    const progress = emptyAcademyProgress();
    expect(guideReply(progress, "learn", null).index).toBe(0);
    expect(guideReply(progress, "review", 3)).toEqual(guideReply(progress, "learn", null));
    expect(guideReply(progress, "play", null).index).toBeNull();
    expect(progress.completedIds).toEqual([]);
  });

  it("respecte les leçons hors ordre et ne déduit pas la récence de la sauvegarde", () => {
    const progress = { ...emptyAcademyProgress(), completedIds: [lessons[5].id, lessons[0].id] };
    expect(guideReply(progress, "learn", null).index).toBe(1);
    expect(guideReply(progress, "review", 0).index).toBe(0);
    expect(guideReply(progress, "review", 2).index).toBe(5);
    expect(guideReply(progress, "review", null).message).not.toContain("dernière");
  });

  it("propose le bilan après les neuf exercices et permet de rejouer", () => {
    const all = { ...emptyAcademyProgress(), completedIds: lessons.map(l => l.id) };
    expect(guideReply(all, "learn", null).index).toBe(lessons.length);
    expect(guideReply(all, "review", 4).index).toBe(4);
  });

  it("isole le mode silencieux par profil", () => {
    expect(new Set(["guest", "a", "b"].map(bubbleKey)).size).toBe(3);
    expect(bubbleKey(null)).toBeNull();
  });
});
