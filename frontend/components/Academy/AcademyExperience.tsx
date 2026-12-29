"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Chessboard } from "react-chessboard";

import { bubbleKey } from "@/lib/academy/guide";
import { academyBack } from "@/lib/mobile/back";
import styles from "./Lesson.module.css";
import { World } from "@/components/Nox/Universe";
import AcademyPath from "./AcademyPath";
import { followingLesson, welcomeLesson } from "@/lib/academy/path";
import Reaction from "./Reaction";
import NoxAvatar from "@/components/Nox/NoxAvatar";
import { ACADEMY_LESSONS } from "@/lib/academy/curriculum";
import { academyLegalTargets, canSelectAcademyPiece, evaluateAcademyMove } from "@/lib/academy/rules";
import { completeAcademyLesson, emptyAcademyProgress, parseAcademyProgress, type AcademyProgress } from "@/lib/academy/progress";

type Availability = "ready" | "blocked" | "unavailable" | "changed";
const BUTTON = "inline-flex min-h-12 items-center justify-center rounded-xl px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300";
const primary = BUTTON + " bg-indigo-600 text-white hover:bg-indigo-500";
const secondary = BUTTON + " border border-gray-700 bg-gray-900 text-gray-200 hover:border-indigo-500";

export default function AcademyExperience({ scope, authenticated, firstMove }: { firstMove: boolean; scope: string | null; authenticated: boolean }) {
  const boardRef = useRef<HTMLDivElement>(null);
  const storageKey = scope ? `nox:academy:progress:v1:${scope}` : null;
  const [progress, setProgress] = useState<AcademyProgress | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [availability, setAvailability] = useState<Availability>("ready");
  const [selected, setSelected] = useState<string | null>(null);
  const [keyboardTarget, setKeyboardTarget] = useState("");
  const quietKey = bubbleKey(scope);
  const [quiet, setQuiet] = useState(false);
  const [recent, setRecent] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [declined, setDeclined] = useState(false);
  const [hint, setHint] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "select" | "illegal" | "other_legal" | "correct">("idle");
  const [resultFen, setResultFen] = useState<string | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const lesson = index === null ? undefined : ACADEMY_LESSONS[index];

  useEffect(() => {
    if (index === null || availability !== "ready") return;
    function returnToPath(event: Event) {
      event.preventDefault();
      goTo(null);
    }
    document.addEventListener(academyBack, returnToPath);
    return () => document.removeEventListener(academyBack, returnToPath);
  }, [index, availability]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let loaded = emptyAcademyProgress();
      try {
        if (storageKey) loaded = parseAcademyProgress(window.localStorage.getItem(storageKey));
      } catch { setStorageFailed(true); }
      try {
        if (quietKey) setQuiet(localStorage.getItem(quietKey) === "1");
      } catch { /* The preference remains in this session. */ }
      setIndex(welcomeLesson(firstMove, loaded));
      setProgress(loaded);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey, firstMove, quietKey]);

  // Recheck visible lessons when a game starts or the session changes, even for an initially guest tab.
  // No live position, engine or advice is requested by this route.
  useEffect(() => {
    let cancelled = false;
    let inFlight: AbortController | null = null;
    async function check() {
      if (inFlight || cancelled || document.visibilityState === "hidden") return;
      const controller = new AbortController();
      inFlight = controller;
      const timer = window.setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch("/api/academy/access", { cache: "no-store", signal: controller.signal });
        if (cancelled) return;
        if (response.status === 409) { setAvailability("blocked"); return; }
        if (!response.ok) { setAvailability("unavailable"); return; }
        const access = await response.json() as { allowed?: boolean; scope?: string | null; authenticated?: boolean };
        if (cancelled) return;
        setAvailability(access.authenticated !== authenticated || access.scope !== scope ? "changed" : access.allowed === true ? "ready" : "blocked");
      } catch {
        if (!cancelled) setAvailability("unavailable");
      } finally {
        window.clearTimeout(timer);
        inFlight = null;
      }
    }
    void check();
    const timer = window.setInterval(() => void check(), 3000);
    const onVisible = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      cancelled = true;
      inFlight?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [scope, authenticated]);

  const intro = firstMove && lesson?.id === "pawn-step";
  const finishedStep = feedback === "correct";
  const canPlay = Boolean(progress && lesson && availability === "ready" && !finishedStep);
  const squareStyles = useMemo(() => {
    const styles: Record<string, CSSProperties> = {};
    if (!lesson) return styles;
    if (finishedStep) {
      styles[lesson.to] = { background: "rgba(52,211,153,0.42)", boxShadow: "inset 0 0 0 3px #34d399" };
    } else if (selected) {
      styles[selected] = { boxShadow: "inset 0 0 0 3px #818cf8" };
      for (const target of academyLegalTargets(lesson, selected)) styles[target] = {
        background: "radial-gradient(circle, rgba(79,70,229,0.75) 0 18%, transparent 20%)",
      };
    }
    if (intro && !finishedStep) {
      const target = selected === lesson.from ? lesson.to : lesson.from;
      styles[target] = { ...styles[target], boxShadow: "inset 0 0 0 4px #312e81, inset 0 0 0 7px #fde047" };
    }
    return styles;
  }, [lesson, selected, finishedStep, intro]);

  function toggleQuiet(value: boolean) {
    setQuiet(value);
    if (!quietKey) return;
    try {
      if (value) localStorage.setItem(quietKey, "1");
      else localStorage.removeItem(quietKey);
    } catch { /* Keep the preference in memory when storage is disabled. */ }
  }

  function attempt(from: string, to: string): boolean {
    if (!canPlay || !lesson || !progress) return false;
    const result = evaluateAcademyMove(lesson, from, to);
    setFeedback(result.kind);
    if (result.kind !== "correct") {
      if (from !== to) setAttempts(n => Math.min(2, n + 1));
      setSelected(canSelectAcademyPiece(lesson, from) ? from : null);
      return false;
    }
    setRecent(index);
    setResultFen(result.fen);
    setSelected(null);
    setHint(false);
    let next = completeAcademyLesson(progress, lesson.id);
    // Union the saved known IDs so two tabs cannot accidentally discard earlier completions.
    if (storageKey) {
      try {
        const stored = parseAcademyProgress(window.localStorage.getItem(storageKey));
        for (const id of stored.completedIds) next = completeAcademyLesson(next, id);
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch { setStorageFailed(true); }
    }
    setProgress(next);
    window.requestAnimationFrame(() => {
      const action = document.getElementById("academy-next");
      action?.focus({ preventScroll: true });
      // Closing the keyboard form can leave the footer in view and push rank 8 offscreen.
      const board = boardRef.current;
      if (board && getComputedStyle(board).position === "sticky") {
        action?.scrollIntoView({ block: "end", behavior: "instant" });
      }
    });
    return true;
  }

  function tap(square: string) {
    if (!canPlay || !lesson) return;
    if (square === selected) { setSelected(null); return; }
    if (canSelectAcademyPiece(lesson, square)) {
      setFeedback("idle");
      setSelected(square);
      return;
    }
    if (selected) attempt(selected, square);
    else setFeedback("select");
  }

  function goTo(next: number | null) {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    setAttempts(0);
    setDeclined(false);
    if (next !== null) setRecent(null);
    setIndex(next);
    setResultFen(null);
    setFeedback("idle");
    setSelected(null);
    setKeyboardTarget("");
    setHint(false);
  }

  if (availability !== "ready") {
    return <main className="mx-auto max-w-lg space-y-4 px-4 py-10 text-white">
      <Link href="/?mode=progression" className={secondary}>← Progresser</Link>
      <section role="status" className="rounded-2xl border border-indigo-900 bg-gray-900 p-6">
        <h1 tabIndex={-1} className="text-xl font-extrabold">{availability === "blocked" ? "Tu as une partie en cours" : availability === "changed" ? "Ton compte a changé" : "Impossible de vérifier l’accès"}</h1>
        <p className="mt-3 leading-6 text-gray-300">{availability === "blocked" ? "Nox met la leçon en pause jusqu’à la fin de la partie." : "Recharge la page pour retrouver tes leçons en toute sécurité."}</p>
        {availability === "blocked"
          ? <Link href="/?mode=multiplayer&kind=online" className={primary + " mt-4 w-full"}>Reprendre ma partie</Link>
          : <button type="button" onClick={() => window.location.reload()} className={primary + " mt-4 w-full"}>Rouvrir l’Académie</button>}
      </section>
    </main>;
  }

  if (!progress) return <main className="mx-auto max-w-lg px-4 py-10 text-gray-200" role="status">Nox prépare tes leçons…</main>;

  const total = ACADEMY_LESSONS.length;
  const count = progress.completedIds.length;
  const localMessage = storageKey && !storageFailed ? "Tes leçons sont mémorisées sur cet appareil." : "Cette progression reste dans ta session actuelle.";
  if (index === null) return <World scope={scope}><AcademyPath recent={recent} quiet={quiet} onQuiet={toggleQuiet} progress={progress} localMessage={localMessage} onOpen={goTo} /></World>;
  if (!lesson) return <main className="mx-auto max-w-lg space-y-5 px-4 py-8 text-white">
    <section className="rounded-3xl border border-indigo-800 bg-gradient-to-b from-indigo-950/70 to-gray-950 p-6 text-center">
      <div className="flex justify-center"><NoxAvatar size="hero" state="success" /></div>
      <h1 tabIndex={-1} className="mt-6 text-2xl font-black">Tu as terminé les premiers pas !</h1>
      <p className="mt-3 leading-7 text-gray-300">Tu as expérimenté le déplacement des six pièces, une prise et un échec et mat. Les règles spéciales et les stratégies t’attendent ensuite.</p>
      <p className="mt-5 text-lg font-bold text-emerald-300">{count}/{total} leçons terminées</p>
      <Link href="/?mode=multiplayer&kind=ai" className={primary + " mt-6 w-full"}>Essayer une partie</Link>
      <button type="button" onClick={() => goTo(null)} className={secondary + " mt-3 w-full"}>Revoir les leçons</button>
      <Link href="/?mode=progression" className={secondary + " mt-3 w-full"}>Retour à Progresser</Link>
      <p className="mt-4 text-sm text-gray-400">{localMessage} Ces exercices guidés ne mesurent pas encore ta maîtrise.</p>
    </section>
  </main>;

  const offer = !quiet && !declined && !finishedStep && !hint && attempts >= 2;
  const next = followingLesson(progress, index);
  const task = !intro ? lesson.task
    : finishedStep ? "Bravo ! Un pas de e2 à e3."
    : selected === lesson.from ? "Touche la case encadrée (e3)."
    : "Touche le pion blanc encadré (e2).";
  const standardMessage = feedback === "select" ? `Commence par la pièce blanche en ${lesson.from}.` : feedback === "correct" ? lesson.success : feedback === "illegal" ? "Ce déplacement est impossible. Essaie une des cases marquées." : feedback === "other_legal" ? "Ce coup est légal ! Pour cette leçon, essaie la destination demandée." : "Essaie le déplacement demandé. Je peux te donner un indice.";
  const message = !intro || finishedStep ? standardMessage
    : feedback === "other_legal" ? "Ce coup est légal. Pour cet exercice, avance le pion d’une seule case, de e2 à e3."
    : feedback === "illegal" ? "Ce déplacement est impossible. Essaie de faire avancer le pion tout droit, de e2 à e3."
    : selected === lesson.from ? "Le point le plus proche du pion est la case e3."
    : "Le pion est la petite pièce blanche avec une tête ronde.";
  const state = finishedStep ? "success" : feedback === "illegal" || feedback === "other_legal" ? "tip" : "idle";

  return <main className={styles.lesson + " mx-auto max-w-[1080px] px-3 py-4 text-white sm:px-6 sm:py-7"}>
    <header className="mb-3 space-y-2">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => goTo(null)} className={secondary}>← Parcours</button>
        <p className="text-sm font-bold text-indigo-200">Leçon {index + 1} sur {total}</p>
      </div>
      <div className="flex items-center gap-3">
        <progress aria-label="Leçons terminées" value={count} max={total} className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full accent-indigo-500" />
        <span className="shrink-0 text-sm font-bold text-gray-300">{count}/{total}</span>
      </div>
    </header>
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.8fr)]">
      <section key={lesson.id} className="min-w-0 space-y-2">
        <h1 tabIndex={-1} className="text-xl font-black sm:text-2xl">{lesson.title}</h1>
        <p className="text-sm leading-6 text-gray-300">{lesson.rule}</p>
        <p className="text-base font-semibold leading-6 text-white" aria-live="polite">{task}</p>
        <div ref={boardRef} tabIndex={-1} role="group" className={styles.board + " mx-auto aspect-square w-full max-w-[min(60dvh,640px)] overflow-hidden rounded-2xl border border-gray-700 shadow-xl"} aria-label="Échiquier d’apprentissage">
          <Chessboard
            options={{
              position: resultFen ?? lesson.fen,
              boardOrientation: "white",
              allowDragging: canPlay,
              onPieceDrop: ({ sourceSquare, targetSquare }) => targetSquare ? attempt(sourceSquare, targetSquare) : false,
              onSquareClick: ({ square }) => tap(square),
              squareStyles,
              showAnimations: false,
              allowDrawingArrows: false,
              canDragPiece: ({ square }) => Boolean(square && canSelectAcademyPiece(lesson, square)),
              darkSquareStyle: { backgroundColor: "#556988" },
              lightSquareStyle: { backgroundColor: "#e1e9fa" },
              darkSquareNotationStyle: { color: "#fff" },
              lightSquareNotationStyle: { color: "#223456" },
              arrows: hint && !finishedStep ? [{ startSquare: lesson.from, endSquare: lesson.to, color: "rgba(129,140,248,0.95)" }] : [],
            }}
          />
        </div>
        <p className="text-center text-sm text-slate-300">{finishedStep ? `Coup réussi · ${lesson.from} → ${lesson.to}` : intro ? "Tu peux aussi faire glisser le pion d’une case vers le haut." : "Touche une pièce puis une case, ou fais-la glisser."}</p>
      </section>

      <World scope={scope}><aside className="guide-notes min-w-0 space-y-3">
        <section className="world-panel rounded-3xl border p-4">
          <div className="flex items-start gap-3">
            <div className="relative shrink-0">
              <NoxAvatar size="regular" state={state} showState={quiet} />
              {!quiet && (finishedStep || hint || offer) && <Reaction mood={finishedStep ? "cheer" : "hint"} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="world-light text-sm font-bold">
                {quiet || finishedStep ? "Nox" : hint ? "Mon indice" : offer ? "Je suis là" : "Nox"}
              </p>
              <p role="status" aria-live="polite" className={"mt-1 text-base leading-6 " + (finishedStep ? "text-emerald-200" : "text-gray-100")}>{message}</p>
            </div>
          </div>
          {offer && <p role="status" className="nox-bubble mt-3 rounded-2xl rounded-tl-sm bg-slate-950 p-3 text-base font-semibold">
            On prend notre temps. Tu veux un indice ou tu préfères essayer encore ?
          </p>}
          {!finishedStep && hint && <p role="status" className="mt-3 rounded-xl bg-indigo-950/60 p-3 text-sm leading-6 text-indigo-200">{lesson.hint}</p>}
          {finishedStep ? <button type="button" id="academy-next" onClick={() => goTo(next)} className={primary + " mt-4 w-full"}>{next === total ? "Voir mon bilan" : "Leçon suivante"}</button> :
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => { setHint(true); setSelected(lesson.from); }}
                disabled={hint} className={(offer ? primary : secondary) + " flex-1 disabled:opacity-60"}>
                {hint ? "Indice affiché" : offer ? "Un indice" : "Un indice, Nox ?"}
              </button>
              {offer && <button type="button" onClick={() => {
                setDeclined(true);
                boardRef.current?.focus({ preventScroll: true });
                boardRef.current?.scrollIntoView({ block: "nearest" });
              }} className={secondary + " flex-1"}>Je réessaie</button>}
            </div>}
        </section>

        {!finishedStep && <details key={lesson.id} className="rounded-xl border border-gray-800 bg-gray-900">
          <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-bold text-gray-200 focus-visible:outline-2 focus-visible:outline-indigo-300">Jouer au clavier ou sans glisser</summary>
          <form onSubmit={event => { event.preventDefault(); if (keyboardTarget) attempt(lesson.from, keyboardTarget); }} className="grid gap-3 border-t border-gray-800 p-4">
            <p className="text-sm text-gray-300">Pièce à déplacer : case {lesson.from}.</p>
            <label htmlFor="academy-target" className="text-sm font-bold text-white">Case d’arrivée</label>
            <select id="academy-target" value={keyboardTarget} onChange={event => setKeyboardTarget(event.target.value)} className="min-h-12 rounded-lg border border-gray-700 focus-visible:outline-2 focus-visible:outline-indigo-300 bg-gray-950 px-3 text-base text-white">
              <option value="">Choisis une case</option>
              {academyLegalTargets(lesson, lesson.from).map(target => <option key={target} value={target}>{target}</option>)}
            </select>
            <button type="submit" disabled={!keyboardTarget} className={secondary + " disabled:opacity-50"}>Jouer ce coup</button>
          </form>
        </details>}
        <button type="button" onClick={() => goTo(index)} className={secondary + " w-full"}>Recommencer la leçon</button>
        {index > 0 && <button type="button" onClick={() => goTo(index - 1)} className={secondary + " w-full"}>Revoir la leçon précédente</button>}
        <p className="text-sm text-gray-400">{localMessage}</p>
      </aside></World>
    </div>
  </main>;
}
