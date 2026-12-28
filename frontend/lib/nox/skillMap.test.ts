import { describe, expect, it } from "vitest";
import { applyLearningEvent, createNoxMemoryProfile } from "./memoryRules";
import { buildNoxMission } from "./missionRules";
import { sessionPlan, skillState } from "./skillMap";
import { changedPlayer, playerScope } from "./playerScope";
import { buildNoxDailySession } from "./dailySessionRules";

const date = new Date("2026-09-10T10:00:00Z");
function history(outcomes: string) {
  return [...outcomes].reduce((profile, token, index) => applyLearningEvent(profile, {
    id: String(index), sourceId: "test-" + index, type: "move_review", conceptId: "king_safety",
    occurredAt: date.toISOString(), outcome: token === "+" ? "success" : "failure",
  }), createNoxMemoryProfile(date));
}
const mission = buildNoxMission({ profile: history("---"), events: [], persistent: true, date });

describe("carte des compétences", () => {
  it.each([
    ["", "À découvrir"], ["-", "À découvrir"], ["--", "À découvrir"],
    ["---", "À travailler"], ["---++", "En progrès"], ["+++", "Maîtrisée"],
  ])("respecte les observations %s", (line, expected) => {
    const profile = history(line);
    expect(skillState(profile.mastery.king_safety)).toBe(expected);
    expect(sessionPlan(profile, mission).supported).toBe(expected !== "À découvrir");
  });

  it("neutralise une ancienne justification après reset ou en découverte", () => {
    const empty = sessionPlan(history(""), mission);
    expect(empty.mission.reasonCode).toBe("guided_discovery");
    expect(empty.mission.reason).not.toBe(mission.reason);
    expect(sessionPlan(history("---"), { ...mission, persistent: false }).supported).toBe(false);
    expect(mission.reasonCode).toBe("weakness_confirmed");
  });

  it("refuse la reprise d’une mission identique par un autre joueur", () => {
    const first = buildNoxDailySession({ mission, scope: "a", now: date });
    const stored = { ...first, completedExerciseIds: [first.exerciseIds[0]], completionEventSent: false };
    expect(buildNoxDailySession({ mission, scope: "b", now: date, stored }).completedExerciseIds).toEqual([]);
    expect(buildNoxDailySession({ mission, scope: "a", now: date, stored }).completedExerciseIds).toHaveLength(1);
  });

  it("refuse le contexte d'un invité pour une suppression connectée", () => {
    const request = new Request("http://localhost", { headers: { "X-Nox-Scope": playerScope()! } });
    expect(changedPlayer(request)).toBe(false);
    expect(changedPlayer(request, "a@example.test")).toBe(true);
  });
});
