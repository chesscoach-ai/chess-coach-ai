"use client";

import { useContext } from "react";
import { StyleContext } from "./Crest";
import type { Universe } from "@/lib/nox/universe";

export function useOutfit() {
  return useContext(StyleContext).look.skin;
}

export function armorFilter(skin: Universe["skin"]) {
  if (skin === "ember") return "hue-rotate(135deg) saturate(1.9) drop-shadow(0 0 3px #ff602d)";
  if (skin === "frost") return "hue-rotate(-48deg) saturate(1.65) brightness(1.1) drop-shadow(0 0 3px #53edff)";
}

// Two mirrored layers sit behind the original rank artwork.
export function Mantle({ skin }: Pick<Universe, "skin">) {
  if (!skin) return null;
  const fire = skin === "ember";
  return <svg aria-hidden="true" data-mantle={skin} className="pointer-events-none absolute inset-0 size-full"
    viewBox="0 0 100 100" strokeLinejoin="round">
    {[false, true].map(mirror =>
      <g key={String(mirror)} transform={mirror ? "translate(100 0) scale(-1 1)" : undefined}>
        {fire ? <>
          <path fill="#99203b" stroke="#ff8156" strokeWidth="1.6"
            d="M47 40Q23 50 9 23Q5 39 15 50L4 44Q4 63 17 70L8 69Q18 89 47 83Z" />
          <path fill="#ff5033" d="M40 77Q20 78 13 58L24 64Q12 50 13 38Q21 52 41 54Z" />
          <path fill="#ffe38b" d="M40 72Q24 65 21 51L40 61Z" />
        </> : <>
          <path fill="#3661bb" stroke="#a3ffff" strokeWidth="1.5"
            d="M44 50 5 17 11 47 4 41 15 66 8 62 26 81 47 72Z" />
          <path fill="#57d8ff" d="M6 20 33 60 12 46ZM7 45 30 71 16 64ZM12 66 32 73 26 80Z" />
          <path fill="#edffff" d="M6 20 11 46 16 44ZM6 44 14 60 18 59Z" />
        </>}
      </g>)}
  </svg>;
}
