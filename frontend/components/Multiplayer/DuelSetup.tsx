import { AI_LEVELS, AI_PERSONAS, getAiLevel, getAiPersona } from "@/lib/ai/opponents";
import type { AiOpponentController } from "@/hooks/useAiOpponent";
import { expandGame } from "./fullscreen";
import NoxAvatar from "@/components/Nox/NoxAvatar";

const option = "world-emblem min-h-12 rounded-2xl bg-white/10 px-1 py-2 text-sm font-extrabold";
const colors = [["white", "Blancs"], ["black", "Noirs"], ["random", "Au hasard"]] as const;

export default function DuelSetup({ opponent }: { opponent: AiOpponentController }) {
  const level = getAiLevel(opponent.levelId);
  return <section className="world-panel mx-auto max-w-lg space-y-4 rounded-3xl border p-4 text-white">
    <div className="flex items-center gap-3">
      <NoxAvatar showState={false} />
      <div><h2 className="text-xl font-black">À toi de choisir</h2>
        <p className="text-sm text-slate-200">Partie libre, sans classement.</p></div>
    </div>
    <fieldset><legend className="mb-2 font-bold">Niveau de l’ordinateur</legend>
      <div className="grid grid-cols-3 gap-2">
        {AI_LEVELS.map((item, index) => <button key={item.id} type="button" className={option}
          aria-pressed={opponent.levelId === item.id} onClick={() => opponent.setLevelId(item.id)}>
          <span aria-hidden="true" className="mb-1 flex h-4 items-end justify-center gap-0.5">
            {AI_LEVELS.map((step, n) => <span key={step.id} className="w-1 rounded-full bg-current"
              style={{height: 5 + n * 2, opacity: n <= index ? 1 : .22}} />)}
          </span>{item.label}
        </button>)}
      </div>
      <p className="mt-2 text-sm text-slate-200" role="status">{level.description} ≈ {level.estimatedElo} Elo.</p>
    </fieldset>
    <fieldset><legend className="mb-2 font-bold">Tes pièces</legend>
      <div className="grid grid-cols-3 gap-2">
        {colors.map(([id, label]) => <button key={id} type="button" className={option}
          aria-pressed={opponent.preferredColor === id} onClick={() => opponent.setPreferredColor(id)}>{label}</button>)}
      </div>
      <p className="mt-1 text-sm text-slate-300">Les Blancs commencent.</p>
    </fieldset>
    <label className="block font-bold">Style de jeu
      <select className="mt-1 block min-h-11 w-full rounded-xl border border-slate-600 bg-slate-950 px-3 text-sm"
        value={opponent.personaId} onChange={event => {
          const persona = AI_PERSONAS.find(item => item.id === event.target.value);
          if (persona) opponent.setPersonaId(persona.id);
        }}>
        {AI_PERSONAS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <span className="text-sm font-normal text-slate-300">{getAiPersona(opponent.personaId).subtitle}</span>
    </label>
    <button type="button" className="world-action min-h-13 w-full rounded-2xl font-black" onClick={() => { expandGame(); opponent.startNewGame(); }}>Lancer la partie ↗</button>
  </section>;
}
