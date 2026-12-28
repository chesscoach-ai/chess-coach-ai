import { ACADEMY_LESSONS } from "./curriculum";
import { nextAcademyLessonIndex, type AcademyProgress } from "./progress";

// Keep the original sequence and v1 IDs, including for partially completed saves.
export const chapters = [
  {
    title: "Découvrir les pièces",
    steps: [
      { id: "pawn-step", icon: "♟︎", label: "Un pas" },
      { id: "pawn-double", icon: "♟︎", label: "Deux pas" },
    ],
  },
  {
    title: "Jouer et capturer",
    steps: [
      { id: "pawn-capture", icon: "♟︎", label: "Prise" },
      { id: "rook", icon: "♜", label: "Tour" },
      { id: "bishop", icon: "♝", label: "Fou" },
      { id: "knight", icon: "♞", label: "Cavalier" },
      { id: "queen", icon: "♛", label: "Dame" },
    ],
  },
  {
    title: "Protéger le roi et faire mat",
    steps: [
      { id: "king", icon: "♚", label: "Roi" },
      { id: "checkmate", icon: "♛", label: "Mat" },
    ],
  },
];

export function followingLesson(progress: AcademyProgress, index: number) {
  const next = ACADEMY_LESSONS.findIndex((lesson, i) =>
    i > index && !progress.completedIds.includes(lesson.id));
  return next < 0 ? nextAcademyLessonIndex(progress) : next;
}
