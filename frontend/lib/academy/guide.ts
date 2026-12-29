import { ACADEMY_LESSONS } from "./curriculum";
import { nextAcademyLessonIndex, type AcademyProgress } from "./progress";

export type Intent = "learn" | "review" | "play";

export function guideReply(progress: AcademyProgress, intent: Intent, recent: number | null) {
  const next = nextAcademyLessonIndex(progress);
  const completed = ACADEMY_LESSONS.map((_, i) => i)
    .filter(i => progress.completedIds.includes(ACADEMY_LESSONS[i].id));
  if (intent === "play") return {
    message: "On joue contre l’ordinateur ? Tu auras les blancs et tu pourras prendre ton temps.",
    action: "Jouer sans classement", index: null,
  };
  if (intent === "review" && completed.length) {
    // Saved IDs are in curriculum order, not a history of attempts.
    const index = recent !== null && completed.includes(recent) ? recent : completed[completed.length - 1];
    return {
      message: "Tu as déjà réussi cet exercice. On essaie de retrouver le coup sans indice ?",
      action: "Rejouer · " + ACADEMY_LESSONS[index].title, index,
    };
  }
  if (next === ACADEMY_LESSONS.length) return {
    message: "Tu as terminé les exercices guidés ! On regarde ce que tu as découvert ?",
    action: "Voir mon bilan", index: next,
  };
  return {
    message: completed.length
      ? "Voici la première leçon qui reste à faire. " + ACADEMY_LESSONS[next].rule
      : "Un seul pion à déplacer. Touche-le, puis touche la case juste devant lui.",
    action: ACADEMY_LESSONS[next].title, index: next,
  };
}

export const bubbleKey = (scope: string | null) => scope ? "nox:academy:quiet:v1:" + scope : null;
