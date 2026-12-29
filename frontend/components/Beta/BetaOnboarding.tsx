"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { Palette } from "@/components/Nox/Universe";
import NoxStage from "@/components/Nox/NoxStage";
import { trackBetaEvent } from "@/lib/beta/client";
import {
  NOX_ONBOARDING_STORAGE_KEY,
  NOX_START_OPTIONS,
  shouldShowNoxOnboarding,
  type NoxStartOption,
} from "@/lib/beta/onboardingRules";

export default function BetaOnboarding() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const dismissed = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let hasSeen = false;
    try {
      hasSeen = Boolean(window.localStorage.getItem(NOX_ONBOARDING_STORAGE_KEY));
    } catch { /* Private browsing must not block playing. */ }
    if (!shouldShowNoxOnboarding(params, hasSeen, process.env.NODE_ENV)) return;
    const dialog = dialogRef.current;
    const timer = window.setTimeout(() => {
      if (!dismissed.current && dialog && !dialog.open) {
        dialog.showModal();
        primaryRef.current?.focus({ preventScroll: true });
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      if (dialog?.open) dialog.close();
    };
  }, []);

  function finish(option?: NoxStartOption) {
    dismissed.current = true;
    try {
      window.localStorage.setItem(NOX_ONBOARDING_STORAGE_KEY, new Date().toISOString());
    } catch { /* The visitor can still continue without persistence. */ }
    try {
      trackBetaEvent("onboarding_completed");
    } catch { /* Analytics must never prevent navigation. */ }
    dialogRef.current?.close();
    if (option) router.push(option.href);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="nox-welcome-title"
      aria-describedby="nox-welcome-description"
      onCancel={(event) => { event.preventDefault(); finish(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-[1.75rem] border border-indigo-800/80 bg-gray-950 p-0 text-white shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-sm"
    >
      <div className="world-panel relative overflow-hidden bg-linear-to-b from-[#292455] via-[#11132c] to-gray-950 px-4 pb-4 pt-5 sm:px-6 sm:pb-6">
        <button type="button" onClick={() => finish()} className="absolute right-2 top-2 z-10 flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-gray-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300">
          Passer
        </button>
        <div className="flex flex-col items-center text-center">
          <NoxStage />
          <h2 id="nox-welcome-title" className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">Salut, moi c’est Nox.</h2>
          <div className="my-2 w-full"><Palette /></div>
          <p id="nox-welcome-description" className="mt-1 max-w-xs text-base leading-relaxed text-gray-300">
            Où en es-tu aux échecs ?
          </p>
        </div>

        <div className="mt-2 grid gap-3">
          {NOX_START_OPTIONS.map((option) => (
            <button
              key={option.id}
              ref={option.id === "first" ? primaryRef : undefined}
              type="button"
              onClick={() => finish(option)}
              className={`flex min-h-[72px] motion-safe:active:translate-y-0.5 active:shadow-none items-center gap-3 rounded-2xl border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 motion-reduce:transition-none ${option.id === "first" ? "border-teal-100 world-action bg-teal-300 text-slate-950 shadow-[0_4px_0_#13877f] hover:bg-teal-200" : "border-[#41476c] bg-[#202541] shadow-[0_4px_0_#11152f] text-white hover:border-indigo-500"}`}
            >
              <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-2xl ${option.id === "first" ? "bg-transparent" : "bg-gray-950"}`}>{option.id === "first" ? "♙" : option.id === "learn" ? "✦" : "♞"}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-extrabold leading-snug">{option.title}</span>
                <span className={`mt-1 block text-sm leading-5 ${option.id === "first" ? "text-inherit" : "text-gray-300"}`}>{option.description}</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-lg">→</span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-center text-sm leading-6 text-slate-300">
          Tu peux commencer sans compte.
        </p>
      </div>
    </dialog>
  );
}
