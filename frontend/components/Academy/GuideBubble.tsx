import { StyleContext } from "@/components/Nox/Crest";
import { voices } from "@/lib/nox/universe";
import { useContext, type ReactNode } from "react";
import Link from "next/link";
import { guideReply, type Intent } from "@/lib/academy/guide";
import type { AcademyProgress } from "@/lib/academy/progress";
import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";

export type GuideProps = {
  progress: AcademyProgress;
  recent: number | null;
  quiet: boolean;
  onQuiet: (value: boolean) => void;
  onOpen: (index: number) => void;
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200";
const choices = [
  ["learn", "Apprendre"], ["review", "Réviser"], ["play", "Jouer"],
] as const;

export default function GuideBubble({ progress, recent, quiet, onQuiet, onOpen, children, intent, choose }: GuideProps & {
  children: ReactNode;
  intent: Intent | "hello" | null;
  choose: (value: Intent | "hello" | null) => void;
}) {
  const voice = voices[useContext(StyleContext).look.voice ?? "friendly"];
  const count = progress.completedIds.length;
  const reply = intent && intent !== "hello" && guideReply(progress, intent, recent);
  const greeting = count === ACADEMY_LESSONS.length ? "Tous les exercices guidés sont cochés ! Envie de rejouer ?"
    : recent !== null ? "Beau coup ! On le refait ensemble ou tu veux découvrir la suite ?"
    : count ? "On reprend le chemin ou tu préfères revoir un coup ?" : voice.start;
  const action = "world-action mt-3 flex w-full min-h-12 items-center justify-center rounded-2xl px-3 py-2 font-black " + focus;

  return <section aria-label="Conseils de Nox">
    <button type="button" className={`world-light flex min-h-11 w-full items-center justify-between rounded-xl text-sm font-bold ${focus}`}
      aria-expanded={!quiet} aria-controls="academy-guide"
      onClick={() => { choose(null); onQuiet(!quiet); }}>
      {quiet ? "Parler à Nox" : "Masquer les bulles de Nox"}
      <span aria-hidden="true" className="text-xl">{quiet ? "+" : "−"}</span>
    </button>
    <div id="academy-guide" hidden={quiet} className="nox-bubble relative mb-2 rounded-2xl rounded-tl-sm bg-[#090e24] p-3">
      <p role="status" aria-atomic="true" className="text-base font-semibold leading-snug text-white">
        {intent === "hello" ? voice.heart : reply ? reply.message : greeting}
      </p>
      <div role="group" aria-label="Je veux" className="mt-3 flex flex-wrap gap-2">
        {choices.map(([id, label]) => {
          if (id === "review" && !count) return null;
          return <button type="button" key={id} aria-pressed={intent === id}
            onClick={() => choose(intent === id ? null : id)}
            className={`world-emblem min-h-11 flex-1 rounded-xl bg-white/10 px-2 text-sm font-bold text-white ${focus}`}>
            {id === "learn" && count === ACADEMY_LESSONS.length ? "Bilan" : label}
          </button>;
        })}
      </div>
      {reply && (reply.index === null
        ? <Link className={action} href="/academy/game"><span>{reply.action}</span><span aria-hidden="true" className="ml-2">→</span></Link>
        : <button type="button" className={action} onClick={() => { if (reply.index !== null) onOpen(reply.index); }}><span>{reply.action}</span><span aria-hidden="true" className="ml-2">→</span></button>)}
    </div>
    {!reply && children}
  </section>;
}
