import { useState } from "react";
import type { Intent } from "@/lib/academy/guide";
import Reaction from "./Reaction";
import GuideBubble, { type GuideProps } from "./GuideBubble";
import Link from "next/link";
import LessonTrack from "@/components/Academy/LessonTrack";
import NoxStage from "@/components/Nox/NoxStage";
import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";
import { chapters } from "@/lib/academy/path";
import { nextAcademyLessonIndex } from "@/lib/academy/progress";

type Props = GuideProps & { localMessage: string };

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export default function AcademyPath(props: Props) {
  const { progress, localMessage, onOpen } = props;
  const [intent, choose] = useState<Intent | "hello" | null>(null);
  const next = nextAcademyLessonIndex(progress);
  const lesson = ACADEMY_LESSONS[next];
  const count = progress.completedIds.length;
  const total = ACADEMY_LESSONS.length;
  return (
    <main className="world-path mx-auto max-w-xl px-3 pb-8 pt-2 sm:px-6 sm:pt-5">
      <header className="mb-2 flex items-center justify-between text-sm font-bold">
        <Link href="/?mode=progression" className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-indigo-200 ${focus}`}>
          ← Progresser
        </Link>
        <span className="text-slate-300">{count}/{total} leçons terminées</span>
      </header>
      <section className="world-panel overflow-hidden rounded-[28px] border border-indigo-500/60 bg-linear-to-br from-[#32296a] via-[#201d50] to-[#11162e] p-4 pb-5">
        <div className="flex items-center gap-3">
          {props.quiet ? <NoxStage compact /> :
            <button type="button" aria-label="Faire un cœur à Nox" aria-pressed={intent === "hello"}
              className={`relative shrink-0 rounded-3xl ${focus}`}
              onClick={() => choose(intent === "hello" ? null : "hello")}>
              <NoxStage compact happy={intent === "hello"} />
              <Reaction mood={intent ?? (props.recent !== null ? "cheer" : "hello")} />
            </button>}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">Académie Nox</p>
            <h1 tabIndex={-1} className="text-2xl font-black tracking-tight">Les premiers pas</h1>
            <div className="mt-3"><LessonTrack completed={progress.completedIds} /></div>
          </div>
        </div>
        <GuideBubble {...props} intent={intent} choose={choose}>
        <button id="academy-continue" onClick={() => onOpen(next)}
          className={`mt-2 flex min-h-16 shadow-[0_4px_0_#13877f] motion-safe:active:translate-y-0.5 active:shadow-none w-full items-center justify-between gap-2 rounded-2xl world-action bg-teal-300 px-4 py-2 text-left font-black text-slate-950 hover:bg-teal-200 ${focus}`}>
          <span>
            {lesson && <span className="block text-sm font-bold text-inherit">{count ? "Reprendre" : "Commencer"} · Leçon {next + 1}</span>}
            {lesson?.title ?? "Voir mon bilan"}
          </span>
          <span aria-hidden="true" className="text-2xl">→</span>
        </button>
        </GuideBubble>
      </section>
      <Link href="/academy/game" className={`mt-3 flex min-h-14 items-center justify-between gap-2 rounded-2xl border border-teal-800 bg-teal-950/60 px-4 py-2 text-teal-100 ${focus}`}>
        <span><strong className="block">Ma première partie avec Nox</strong>
          <span className="text-sm">Ordinateur débutant · Sans classement</span></span>
        <span aria-hidden="true">→</span>
      </Link>
      <ol aria-label="Chapitres" className="mt-5 space-y-6">
        {chapters.map(({ title, steps }, i) => (
          <li key={title} className="px-1">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <span className="rounded-lg bg-indigo-400/15 px-2 py-1 text-xs font-black text-indigo-200">0{i + 1}</span>{title}
              <span className="ml-auto shrink-0 text-xs tabular-nums text-slate-300">
                {steps.filter(step => progress.completedIds.includes(step.id)).length}/{steps.length}
              </span>
            </h2>
            <div className="relative mx-auto mt-4 flex max-w-sm justify-around">
              <div aria-hidden="true" className="absolute inset-x-[16%] top-6 border-t-[5px] border-dotted border-slate-600" />
              {steps.map(({ id, icon, label }, position) => {
                const index = ACADEMY_LESSONS.findIndex(item => item.id === id);
                const done = progress.completedIds.includes(id);
                const current = next === index;
                const colors = done ? "border-teal-200 world-action bg-teal-300 text-teal-950 shadow-[0_5px_0_#13877f]"
                  : current ? "border-amber-100 bg-amber-300 text-amber-950 shadow-[0_5px_0_#bd6919] ring-4 ring-amber-400/25"
                  : "border-[#49567d] bg-[#283253] text-indigo-100 shadow-[0_5px_0_#141932]";
                return (
                  <button key={id} onClick={() => onOpen(index)} aria-current={current ? "step" : undefined}
                    aria-label={`${label} · Leçon ${index + 1} · ${ACADEMY_LESSONS[index].title}${done ? " · terminée, rejouer" : ""}`}
                    className={`relative flex min-w-12 flex-col items-center gap-2 rounded-lg text-xs font-bold motion-safe:active:translate-y-1 ${position % 2 ? "mt-3" : ""} ${current ? "text-amber-200" : "text-slate-200"} ${focus}`}>
                    <span aria-hidden="true" className={`relative grid size-12 place-items-center rounded-full border-2 text-3xl ${colors}`}>
                      {icon}
                      {done && <span className="absolute -right-1 bottom-0 grid size-5 place-items-center rounded-full bg-teal-950 text-xs text-teal-100">✓</span>}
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
