"use client";

import { armorFilter, Mantle, useOutfit } from "./Outfit";
import type { Universe } from "@/lib/nox/universe";
import { Crest } from "./Crest";
import Image from "next/image";

import { getNoxRankVisual } from "@/lib/nox/rankAssets";
import type { NoxRankId } from "@/lib/nox/progressionTypes";

export default function NoxStage({ compact = false, rank = "squire", preview }: { preview?: Universe["skin"] | "classic"; compact?: boolean; rank?: NoxRankId }) {
  const chosen = useOutfit();
  const skin = preview === "classic" ? undefined : preview ?? chosen;
  return (
    <div aria-hidden="true" className={`pointer-events-none relative isolate shrink-0 ${compact ? "size-24" : "size-36 [@media(max-height:680px)]:size-24"}`}>
      <div className="absolute -inset-x-14 -inset-y-6 -z-10 bg-[radial-gradient(ellipse,var(--aura),transparent_68%)] opacity-40" />
      <svg viewBox="0 0 200 140" className="absolute -left-1/4 top-0 -z-10 h-full w-[150%]" fill="none">
        <ellipse cx="100" cy="122" rx="60" ry="12" fill="#121538" stroke="var(--light)" strokeWidth="2"/>
        <ellipse cx="100" cy="119" rx="54" ry="9" fill="var(--aura)"/>
        <path d="M37 39q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10M165 70q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8" fill="#ffdb83"/>
        <path d="M151 22v12m-6-6h12M21 83v8m-4-4h8" stroke="#a7f3ff" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      <Mantle skin={skin} />
      <Image style={{ filter: armorFilter(skin) }} src={getNoxRankVisual(rank).avatar} alt="" width={512} height={512} loading="eager" unoptimized className="relative world-character mx-auto h-[88%] w-[88%] object-contain" />
      <span className="world-emblem absolute bottom-[8%] right-[4%] grid size-[25%] place-items-center rounded-full border-2 border-white/80 bg-(--aura) p-[4%] text-(--ink) shadow-lg"><Crest /></span>
    </div>
  );
}
