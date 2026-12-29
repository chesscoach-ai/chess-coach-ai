import { useContext } from "react";
import { StyleContext } from "./Crest";
import type { Universe } from "@/lib/nox/universe";

export default function Charm({ happy, pin }: { happy: boolean; pin?: Universe["pin"] }) {
  const { look } = useContext(StyleContext);
  const shape = pin ?? look.pin;
  if (!shape) return null;
  const sun = shape === "sun";
  return <svg aria-hidden="true" data-charm={shape} viewBox="0 0 52 52"
    className={pin ? "size-8" : "absolute bottom-[7%] -left-[4%] size-[39%] drop-shadow-lg"}>
    <g strokeLinejoin="round" strokeWidth="2.5">
      {sun ? <path fill="#ffb332" stroke="#fff1b6" d="M26 2l6 8 10-2-1 10 9 5-7 8 3 10-11-1-9 10-8-10-11 1 3-10-8-8 9-5-1-10 10 2Z" />
        : <path fill="#a899ff" stroke="#eeeaff" d="M26 2Q46 25 46 32a20 17 0 1 1-40 0Q6 24 26 2Z" />}
    </g>
    <ellipse cx="26" cy="29" rx="16" ry="15" fill={sun ? "#ffdf74" : "#cfc7ff"} />
    <g fill="none" stroke="#261c48" strokeWidth="3" strokeLinecap="round">
      <path d={happy ? "M15 28q3-6 6 0m10 0q3-6 6 0" : "M18 25v3m16-3v3"} />
      <path d={happy ? "M21 33q5 9 10 0Z" : "M23 33q3 3 6 0"} />
    </g>
    <path d="M13 32h3m20 0h3" stroke="#f07685" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}
