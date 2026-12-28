import { expect, it } from "vitest";
import { ACADEMY_LESSONS } from "./curriculum";
import { welcomeLesson } from "./path";
import { emptyAcademyProgress, completeAcademyLesson } from "./progress";

it("opens only the first fixed position on an explicit first visit", () => {
  const fresh = emptyAcademyProgress();
  expect(welcomeLesson(false, fresh)).toBeNull();
  expect(ACADEMY_LESSONS[welcomeLesson(true, fresh)!].id).toBe("pawn-step");
  expect(fresh.completedIds).toEqual([]);
});

it("preserves the path even when another lesson was completed first", () => {
  for (const { id } of ACADEMY_LESSONS) {
    expect(welcomeLesson(true, completeAcademyLesson(emptyAcademyProgress(), id))).toBeNull();
  }
});
