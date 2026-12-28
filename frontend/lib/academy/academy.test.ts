import { chapters, followingLesson } from "./path";
import { describe, expect, it } from "vitest";
import { Chess, validateFen } from "chess.js";
import { ACADEMY_LESSONS } from "./curriculum";
import { academyLegalTargets, canSelectAcademyPiece, evaluateAcademyMove } from "./rules";
import { completeAcademyLesson, emptyAcademyProgress, nextAcademyLessonIndex, parseAcademyProgress } from "./progress";

describe("Les premiers pas", () => {
  it.each(ACADEMY_LESSONS)("has a valid, playable position and a legal solution: $id", lesson => {
    expect(validateFen(lesson.fen).ok).toBe(true);
    const board = new Chess(lesson.fen);
    expect(board.turn()).toBe("w");
    expect(board.isCheck()).toBe(false);
    expect(board.isGameOver()).toBe(false);
    expect(canSelectAcademyPiece(lesson, lesson.from)).toBe(true);
    expect(academyLegalTargets(lesson, lesson.from)).toContain(lesson.to);
    const result = evaluateAcademyMove(lesson, lesson.from, lesson.to);
    expect(result.kind).toBe("correct");
    if (result.kind !== "correct") throw new Error("Missing valid result");
    expect(new Chess(result.fen).get(lesson.to)?.color).toBe("w");
    if (lesson.goal === "checkmate") expect(new Chess(result.fen).isCheckmate()).toBe(true);
  });

  it("distinguishes illegal moves, legal alternatives and the requested move", () => {
    const lesson = ACADEMY_LESSONS[0];
    expect(evaluateAcademyMove(lesson, "e2", "e5")).toEqual({ kind: "illegal" });
    expect(evaluateAcademyMove(lesson, "e2", "e4")).toEqual({ kind: "other_legal" });
    expect(evaluateAcademyMove(lesson, "e2", "e3").kind).toBe("correct");
    expect(evaluateAcademyMove(lesson, "?", "e3").kind).toBe("illegal");
    expect(academyLegalTargets(lesson, "invalid")).toEqual([]);
    expect(canSelectAcademyPiece(lesson, "h8")).toBe(false);
  });

  it("removes the captured piece and forbids moving a king into check", () => {
    const capture = ACADEMY_LESSONS.find(lesson => lesson.id === "pawn-capture")!;
    const result = evaluateAcademyMove(capture, "e4", "d5");
    expect(result.kind).toBe("correct");
    if (result.kind !== "correct") throw new Error("Expected capture");
    const board = new Chess(result.fen);
    expect(board.get("d5")).toEqual({ type: "p", color: "w" });
    expect(board.get("e4")).toBeUndefined();
    const king = ACADEMY_LESSONS.find(lesson => lesson.id === "king")!;
    expect(evaluateAcademyMove(king, "d4", "e5").kind).toBe("illegal");
  });

  it("resumes the first unfinished lesson, deduplicates and recovers corrupt storage", () => {
    const initial = emptyAcademyProgress();
    expect(nextAcademyLessonIndex(initial)).toBe(0);
    const progress = completeAcademyLesson(initial, "pawn-step");
    expect(nextAcademyLessonIndex(progress)).toBe(1);
    expect(completeAcademyLesson(progress, "pawn-step")).toBe(progress);
    expect(completeAcademyLesson(progress, "unknown")).toBe(progress);
    expect(parseAcademyProgress("{broken")).toEqual(initial);
    expect(parseAcademyProgress(JSON.stringify({version: 2, completedIds: ["pawn-step"]}))).toEqual(initial);
    const restored = parseAcademyProgress(JSON.stringify({version: 1, completedIds: ["rook", "rook", "unknown", "pawn-step"]}));
    expect(restored.completedIds).toEqual(["pawn-step", "rook"]);
    expect(nextAcademyLessonIndex(restored)).toBe(1);
    const done = ACADEMY_LESSONS.reduce((p, lesson) => completeAcademyLesson(p, lesson.id), initial);
    expect(nextAcademyLessonIndex(done)).toBe(ACADEMY_LESSONS.length);
  });
});

describe("Parcours de découverte", () => {
  it("présente chaque identifiant v1 une seule fois dans l’ordre de reprise", () => {
    expect(chapters.flatMap(chapter => chapter.steps.map(step => step.id)))
      .toEqual(ACADEMY_LESSONS.map(lesson => lesson.id));
  });

  it("ne montre pas de bilan prématuré après le mat joué en premier", () => {
    const progress = completeAcademyLesson(emptyAcademyProgress(), "checkmate");
    expect(followingLesson(progress, 8)).toBe(0);
    expect(followingLesson(progress, 7)).toBe(0);
  });

  it("saute les étapes réussies et permet le bilan après une révision", () => {
    const completed = ACADEMY_LESSONS.reduce((p, item) => completeAcademyLesson(p, item.id), emptyAcademyProgress());
    expect(followingLesson(completed, 0)).toBe(9);
    const partial = { ...completed, completedIds: completed.completedIds.filter(id => id !== "bishop") };
    expect(followingLesson(partial, 1)).toBe(4);
  });
});
