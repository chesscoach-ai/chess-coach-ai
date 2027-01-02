"use client";

import Picto from "./Picto";

export type ProductPillar = "play" | "coach" | "progress" | "clan";
export type MenuProps = {
  pillar: ProductPillar;
  onPlay: () => void;
  onProgress: () => void;
  onClan: () => void;
  onCoach: () => void;
};

export default function WorkspaceMenu({ pillar, onPlay, onProgress, onClan, onCoach, mobile }: MenuProps & { mobile?: boolean }) {
  const tabs = [
    ["play", "Jouer", onPlay],
    ["progress", "Progresser", onProgress],
    ["clan", "Clan", onClan],
    ["coach", "Analyser avec Nox", onCoach],
  ] as const;
  return (
    <nav aria-label={mobile ? "Navigation mobile principale" : "Navigation principale"}
      className={mobile
        ? "safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-slate-700 bg-[#101329] px-1 pt-2 md:hidden"
        : "native-sticky-top sticky top-0 z-50 -mx-6 mb-4 hidden border-y border-gray-800 bg-gray-950/95 px-6 py-2 backdrop-blur-xl md:block"}>
      <div className={mobile ? "mx-auto flex max-w-md gap-1" : "mx-auto flex max-w-4xl gap-2"}>
        {tabs.map(([id, label, action]) =>
          <button key={id} type="button" onClick={action} aria-label={label}
            aria-current={id === pillar ? "page" : undefined}
            className={`flex min-h-12 min-w-0 flex-1 items-center justify-center rounded-2xl font-extrabold text-slate-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-white motion-safe:active:scale-95 ${mobile ? "flex-col text-xs" : "gap-2 text-sm"}`}>
            <Picto name={id} />
            {mobile && id === "coach" ? "Analyser" : label}
          </button>)}
      </div>
    </nav>
  );
}
