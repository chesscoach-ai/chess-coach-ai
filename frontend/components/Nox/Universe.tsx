"use client";

import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { voices, crests, decodeUniverse, ink, original, palettes, universeKey, type Universe } from "@/lib/nox/universe";
import NoxStage from "./NoxStage";
import { Crest, StyleContext } from "./Crest";

export function World({ scope, children }: { scope: string | null; children: ReactNode }) {
  return <ScopedWorld key={scope ?? "unknown"} storageKey={universeKey(scope)}>{children}</ScopedWorld>;
}

function ScopedWorld({ storageKey, children }: { storageKey: string | null; children: ReactNode }) {
  const [look, setLook] = useState(original);
  const [temporary, setTemporary] = useState(!storageKey);
  useEffect(() => {
    if (!storageKey) return;
    function load() {
      if (!storageKey) return;
      try { setLook(decodeUniverse(localStorage.getItem(storageKey))); }
      catch { setTemporary(true); }
    }
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) load();
    }
    load();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [storageKey]);

  function choose(next: Universe) {
    setLook(next);
    if (!storageKey) return;
    try {
      if (next === original) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, JSON.stringify(next));
      setTemporary(false);
    } catch { setTemporary(true); }
  }
  return <StyleContext.Provider value={{ look, choose, temporary }}>
    <div className="nox-world" style={{ "--aura": look.color, "--ink": ink(look.color) } as CSSProperties}>
      {children}
    </div>
  </StyleContext.Provider>;
}

export function Palette({ full = false }: { full?: boolean }) {
  const { look, choose, temporary } = useContext(StyleContext);
  const [hex, setHex] = useState<string | null>(null);
  const colorName = palettes.find(([, color]) => color === look.color)?.[0] ?? look.color;
  return <div className="text-center text-sm font-bold">
    <p aria-live="polite">Mon univers · <span className="world-light">{colorName}</span></p>
    <div role="group" aria-label="Couleur du menu" className="mx-auto flex max-w-xs justify-center">
      {palettes.map(([name, color]) => (
        <button key={name} type="button" aria-label={name} aria-pressed={look.color === color}
          onClick={() => choose({ ...look, color })} className="world-swatch">
          <span style={{ backgroundColor: color }}>{look.color === color && "✓"}</span>
        </button>
      ))}
    </div>
    {full && <>
      <div className="mx-auto flex min-h-11 w-fit items-center gap-2 rounded-xl bg-white/10 px-2">
        <label className="flex items-center gap-2">Ma couleur
          <input type="text" aria-label="Code hexadécimal" maxLength={7} autoComplete="off" spellCheck={false}
            value={hex ?? look.color} onFocus={event => event.target.select()} onBlur={() => setHex(null)}
            onChange={event => {
              const value = event.target.value;
              setHex(value);
              if (/^#?[0-9a-f]{6}$/i.test(value)) choose({ ...look, color: "#" + value.slice(-6).toLowerCase() });
            }}
            className="min-h-11 w-22 rounded-lg bg-black/20 text-center font-mono text-base" />
        </label>
        <input type="color" aria-label="Couleur personnalisée" value={look.color}
          onChange={event => choose({ ...look, color: event.target.value })} className="size-11 cursor-pointer" />
      </div>
      {hex !== null && !/^#?[0-9a-f]{6}$/i.test(hex) &&
        <p role="status" className="mt-1 text-xs">Six chiffres ou lettres de A à F, par exemple #84D8FF.</p>}
      <p className="mb-2 mt-4">Mon emblème · {crests[look.crest][0]}</p>
      <div role="group" aria-label="Emblème" className="flex justify-center gap-3">
        {crests.map(([name, d], crest) => <button key={name} type="button" aria-label={name}
          aria-pressed={look.crest === crest} className="world-emblem size-12 rounded-2xl bg-white/10 p-3"
          onClick={() => choose({ ...look, crest })}>
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d={d} /></svg>
        </button>)}
      </div>
    </>}
    {temporary && <p role="status">Style temporaire · stockage indisponible</p>}
  </div>;
}

export function Wardrobe() {
  const ref = useRef<HTMLDialogElement>(null);
  const { look, choose, temporary } = useContext(StyleContext);
  const voice = look.voice ?? "friendly";
  const [greeting, setGreeting] = useState(0);
  return <>
    <button type="button" onClick={() => ref.current?.showModal()} aria-haspopup="dialog"
      className="world-trigger flex min-h-11 items-center gap-1 rounded-2xl px-2 sm:gap-2 sm:px-3 text-sm font-black">
      <span className="size-5"><Crest /></span>Mon Nox
    </button>
    <dialog ref={ref} aria-labelledby="wardrobe-title" className="m-auto max-h-[92dvh] w-[94%] max-w-sm overflow-y-auto overscroll-contain rounded-[2rem] bg-[#101329] text-white backdrop:bg-black/80">
      <div className="world-panel overflow-hidden px-4 py-4 text-center">
        <h2 id="wardrobe-title" className="text-2xl font-black">Mon Nox</h2>
        <button type="button" aria-label="Saluer Nox" className="rounded-full" onClick={() => setGreeting(greeting % 3 + 1)}>
          <NoxStage key={greeting} />
        </button>
        <p aria-live="polite" className="mb-2 font-bold">{voices[voice].hello[greeting]}</p>
        <div role="group" aria-label="Personnalité" className="mb-3 flex gap-1">
          {(Object.keys(voices) as Array<keyof typeof voices>).map(id =>
            <button type="button" key={id} aria-pressed={voice === id}
              className="world-emblem min-h-11 flex-1 rounded-xl bg-white/10 text-sm font-bold"
              onClick={() => { choose({ ...look, voice: id }); setGreeting(0); }}>{voices[id].label}</button>)}
        </div>
        <div role="group" aria-label="Tenue de Nox" className="mb-4 flex gap-2">
          {([["classic", "Classique"], ["ember", "Braise"], ["frost", "Givre"]] as const).map(([skin, label]) =>
            <button key={skin} type="button" aria-pressed={skin === (look.skin ?? "classic")}
              className="world-emblem flex min-w-0 flex-1 flex-col items-center overflow-hidden rounded-2xl bg-white/10 py-1 text-sm font-bold"
              onClick={() => choose({ ...look, skin: skin === "classic" ? undefined : skin })}>
              <span className="relative block size-14">
                <span className="absolute left-1/2 top-1/2 -translate-1/2 scale-[0.56]"><NoxStage compact preview={skin} /></span>
              </span>
              {label}
            </button>)}
        </div>
        <Palette full />
        {!temporary && <p className="mt-4 text-xs text-slate-300">Tes choix sont enregistrés sur cet appareil.</p>}
        <button type="button" onClick={() => ref.current?.close()} className="world-action mt-4 min-h-12 w-full rounded-2xl font-black">Terminé</button>
        <button type="button" onClick={() => { choose(original); setGreeting(0); }} className="mt-2 min-h-11 text-sm font-bold underline">Revenir au style initial</button>
      </div>
    </dialog>
  </>;
}
