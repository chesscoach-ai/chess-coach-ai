import Link from "next/link";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";
import { chapters } from "@/lib/academy/path";
import { nextAcademyLessonIndex, type AcademyProgress } from "@/lib/academy/progress";

type Props = {
  progress: AcademyProgress;
  localMessage: string;
  onOpen: (index: number) => void;
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export default function AcademyPath({ progress, localMessage, onOpen }: Props) {
  const next = nextAcademyLessonIndex(progress);
  const lesson = ACADEMY_LESSONS[next];
  const count = progress.completedIds.length;
  const total = ACADEMY_LESSONS.length;
  return (
    <main className="mx-auto max-w-xl px-3 pb-8 pt-2 sm:px-6 sm:pt-5">
      <header className="mb-2 flex items-center justify-between text-sm font-bold">
        <Link href="/?mode=progression" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-indigo-200 ${focus}`}>
          ← Progresser
        </Link>
        <span className="text-slate-300">{count}/{total} leçons terminées</span>
      </header>
      <section className="rounded-3xl border border-indigo-700 bg-linear-to-br from-indigo-900 via-indigo-950 to-slate-900 p-4">
        <div className="flex items-center gap-4">
          <NoxAvatar size="regular" state={lesson ? "tip" : "success"} showState={false} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">Académie Nox</p>
            <h1 tabIndex={-1} className="text-2xl font-black tracking-tight">Les premiers pas</h1>
            <div className="mt-2 flex gap-1" aria-hidden="true">
              {ACADEMY_LESSONS.map(item => (
                <span key={item.id} className={`h-1.5 flex-1 rounded-full ${progress.completedIds.includes(item.id) ? "bg-teal-300" : "bg-indigo-400/40"}`} />
              ))}
            </div>
          </div>
        </div>
        <button id="academy-continue" onClick={() => onOpen(next)}
          className={`mt-4 flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl bg-teal-300 px-4 py-2 text-left font-black text-slate-950 hover:bg-teal-200 ${focus}`}>
          <span>
            {lesson && <span className="block text-xs font-bold text-teal-950">{count ? "Reprendre" : "Commencer"} · Leçon {next + 1}</span>}
            {lesson?.title ?? "Voir mon bilan"}
          </span>
          <span aria-hidden="true" className="text-2xl">→</span>
        </button>
      </section>
      <Link href="/academy/game" className={`mt-3 flex min-h-14 items-center justify-between gap-2 rounded-2xl border border-teal-800 bg-teal-950/60 px-4 py-2 text-teal-100 ${focus}`}>
        <span><strong className="block">Ma première partie avec Nox</strong>
          <span className="text-sm">Ordinateur débutant · Sans classement</span></span>
        <span aria-hidden="true">→</span>
      </Link>
      <ol aria-label="Chapitres" className="mt-3 space-y-3">
        {chapters.map(({ title, steps }, i) => (
          <li key={title} className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <span className="text-xs font-black text-indigo-300">0{i + 1}</span>{title}
            </h2>
            <div className="relative mt-2 flex justify-evenly">
              <div aria-hidden="true" className="absolute inset-x-7 top-6 border-t-2 border-dashed border-slate-600" />
              {steps.map(({ id, icon, label }) => {
                const index = ACADEMY_LESSONS.findIndex(item => item.id === id);
                const done = progress.completedIds.includes(id);
                const current = next === index;
                const colors = done ? "border-teal-400 bg-teal-950 text-teal-200"
                  : current ? "border-indigo-300 bg-indigo-600 text-white ring-4 ring-indigo-500/25"
                  : "border-slate-600 bg-slate-800 text-slate-200";
                return (
                  <button key={id} onClick={() => onOpen(index)} aria-current={current ? "step" : undefined}
                    aria-label={`${label} · Leçon ${index + 1} · ${ACADEMY_LESSONS[index].title}${done ? " · terminée, rejouer" : ""}`}
                    className={`relative flex min-w-12 flex-col items-center gap-1 rounded-lg text-xs font-bold ${focus}`}>
                    <span aria-hidden="true" className={`relative grid size-12 place-items-center rounded-full border-2 text-3xl ${colors}`}>
                      {icon}
                      {done && <span className="absolute -right-1 bottom-0 grid size-5 place-items-center rounded-full bg-teal-300 text-xs text-gray-950">✓</span>}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm leading-5 text-slate-300">{localMessage} Une étape cochée indique un exercice guidé réussi. La maîtrise se construit en jouant.</p>
    </main>
  );
}
