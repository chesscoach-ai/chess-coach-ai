import { NOX_GOAL_LABELS } from "./memoryRules";
import type { ConceptMastery, NoxMemoryProfile } from "./memoryTypes";
import type { NoxMission } from "./missionTypes";

export function skillState(item?: ConceptMastery) {
  if (item && item.observations >= 3) {
    if (item.status === "weakness") return "À travailler";
    if (item.status === "improving") return "En progrès";
    if (item.status === "mastered") return "Maîtrisée";
  }
  return "À découvrir";
}

// An offered mission can outlive a memory reset. Never repeat an old diagnosis.
export function sessionPlan(profile: NoxMemoryProfile, mission: NoxMission) {
  const item = profile.mastery[mission.conceptId];
  const state = skillState(item);
  const supported = mission.persistent && !mission.preview && state !== "À découvrir";
  const reason = !supported ? "Une session de découverte pour essayer quelques positions."
    : state === "À travailler" ? "Cette difficulté est revenue plusieurs fois. Entraîne-toi sur la session du jour."
    : state === "En progrès" ? "Tes dernières observations indiquent un progrès. Essaie de retrouver ce réflexe."
    : "Le Carnet confirme cet acquis. Vérifie-le sur les positions du jour.";
  return {
    goal: NOX_GOAL_LABELS[mission.conceptId],
    supported,
    mission: { ...mission, reason, reasonCode: !supported ? "guided_discovery" as const
      : state === "À travailler" ? "weakness_confirmed" as const
      : state === "En progrès" ? "improvement_consolidation" as const : "spaced_review" as const },
  };
}
