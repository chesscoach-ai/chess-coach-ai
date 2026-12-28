import { ACADEMY_LESSONS } from "./curriculum";

export type AcademyProgress = { version: 1; completedIds: string[] };
export const emptyAcademyProgress = (): AcademyProgress => ({ version: 1, completedIds: [] });

/** Recover from old/corrupt storage without treating unknown lessons as achievements. */
export function parseAcademyProgress(raw: string | null): AcademyProgress {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null;
    if (!value || typeof value !== "object" || !("version" in value) || value.version !== 1 ||
        !("completedIds" in value) || !Array.isArray(value.completedIds)) return emptyAcademyProgress();
    const ids = new Set<unknown>(value.completedIds);
    return { version: 1, completedIds: ACADEMY_LESSONS.filter(lesson => ids.has(lesson.id)).map(lesson => lesson.id) };
  } catch { return emptyAcademyProgress(); }
}

export function completeAcademyLesson(progress: AcademyProgress, lessonId: string): AcademyProgress {
  if (!ACADEMY_LESSONS.some(lesson => lesson.id === lessonId) || progress.completedIds.includes(lessonId)) return progress;
  return { version: 1, completedIds: [...progress.completedIds, lessonId] };
}

export function nextAcademyLessonIndex(progress: AcademyProgress): number {
  const index = ACADEMY_LESSONS.findIndex(lesson => !progress.completedIds.includes(lesson.id));
  return index < 0 ? ACADEMY_LESSONS.length : index;
}
