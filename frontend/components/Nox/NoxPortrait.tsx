"use client";

import { useId } from "react";
import type { reaction } from "@/lib/multiplayer/reaction";
import { useOutfit } from "./Outfit";
import styles from "./NoxPortrait.module.css";

type Mood = ReturnType<typeof reaction>;
const metal = {
  ember: ["#ffba55", "#fb512c", "#72193e"],
  frost: ["#e1ffff", "#45d9ff", "#2850ba"],
  classic: ["#b2baff", "#7477ff", "#292883"],
};

function Eyes({ mood }: { mood: Mood }) {
  switch (mood) {
    case "win":
      return <path fill="currentColor" d="M33 36 36 43 43 46 36 49 33 56 30 49 23 46 30 43ZM67 36 70 43 77 46 70 49 67 56 64 49 57 46 64 43Z" />;
    case "shared":
      return <path d="M26 50 Q33 36 40 50 M60 50 Q67 36 74 50" />;
    case "loss":
      return <path d="M26 49 Q34 49 39 43 M61 43 Q66 49 74 49" />;
    case "draw":
      return <path d="M32 43 V50 M61 48 Q67 41 74 48" />;
    default:
      return <path d="M33 43 V50 M67 43 V50" />;
  }
}

export default function NoxPortrait({ mood }: { mood: Mood }) {
  const skin = useOutfit();
  const id = useId();
  const [light, accent, shadow] = skin === "ember" || skin === "frost" ? metal[skin] : metal.classic;
  return (
    <svg viewBox="0 0 100 100" width="56" height="56" aria-hidden="true"
      data-expression={mood} data-skin={skin} data-nox-state={mood === "win" ? "success" : "idle"}>
      <defs>
        <linearGradient id={id}>
          {["#454673", "#fff4d7", "#a9add2", "#fcfbff", "#626697"].map((color, i) =>
            <stop key={color} offset={i / 4} stopColor={color} />)}
        </linearGradient>
      </defs>
      <g stroke="#0a102d" strokeWidth="3" strokeLinejoin="round">
        <path fill={shadow} d="M11 97Q12 78 50 75Q88 78 89 97" />
        <path fill={accent} d="M25 81Q49 93 75 81L62 99H38Z" />
        <path fill={accent} d="M47 22Q51 -7 78 4Q93 10 96 36L83 25 86 33Q66 12 47 22Z" />
        <path fill={light} stroke="none" d="M54 12Q76 -6 90 23Q73 6 54 12" />
        <rect x="3" y="38" width="94" height="26" rx="12" fill={accent} />
        <path fill={`url(#${id})`} d="M11 48Q10 19 39 15L50 6 61 15Q90 19 89 48L85 68Q78 78 50 86Q22 78 15 68Z" />
        <path fill="#080d29" stroke="#363764" d="M15 39Q27 30 50 38Q73 30 85 39L81 55Q50 66 19 55Z" />
        <path fill={accent} stroke="#59446b" d="M50 14 57 24 50 34 43 24Z" />
        <path fill={light} stroke="none" d="M50 17V30L46 24Z" />
        <path strokeWidth="4" strokeLinecap="round" d="M27 64V69 M38 67V74 M50 68V78 M62 67V74 M73 64V69" />
      </g>
      <g className={styles.eyes} color={light} stroke="#fff" strokeWidth={mood === "win" ? 1 : 6}
        fill="none" strokeLinecap="round">
        <Eyes mood={mood} />
      </g>
    </svg>
  );
}
