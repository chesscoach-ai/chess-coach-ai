import Picto from "@/components/Layout/Picto";

const marks = {
  hello: ["#ff94b5", "M12 21 3 12C-2 4 7 0 12 6 17 0 26 4 21 12Z"],
  cheer: ["#ffdc76", "M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z"],
  hint: ["#97eafa", "M9 17C9 13 5 14 5 9a7 7 0 1 1 14 0c0 5-4 4-4 8ZM10 21h4"],
} as const;

export default function Reaction({ mood }: { mood: keyof typeof marks | "learn" | "play" | "review" }) {
  const icon = mood === "learn" ? "progress" : mood === "play" ? "play" : mood === "review" ? "history" : null;
  const mark = mood === "hello" || mood === "cheer" || mood === "hint" ? marks[mood] : null;
  return <span aria-hidden="true" key={mood} data-reaction={mood}
    className="nox-reaction pointer-events-none absolute -right-1 -top-1 grid size-8 place-items-center rounded-full rounded-bl-sm border border-white/40 bg-[#262246] text-white shadow-md">
    {icon && <Picto name={icon} size={19} />}
    {mark && <svg width="20" height="20" viewBox="0 0 24 24">
      <path d={mark[1]} fill={mark[0]} stroke={mark[0]} strokeLinecap="round" strokeWidth="1.5" />
    </svg>}
  </span>;
}
