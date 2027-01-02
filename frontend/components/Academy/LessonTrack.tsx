import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";

// The visible text alongside the track already announces the lesson count.
export default function LessonTrack({ completed }: { completed: readonly string[] }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {ACADEMY_LESSONS.map(({ id }) => (
        <span key={id} className={`h-2 flex-1 rounded-full ${completed.includes(id) ? "world-step bg-teal-300" : "bg-indigo-400/40"}`} />
      ))}
    </div>
  );
}
