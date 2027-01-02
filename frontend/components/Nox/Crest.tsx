"use client";

import { createContext, useContext } from "react";
import { crests, original, type Universe } from "@/lib/nox/universe";

export const StyleContext = createContext<{ look: Universe; choose: (look: Universe) => void; temporary: boolean }>({
  look: original, choose: () => {}, temporary: false,
});

export function Crest() {
  const { look } = useContext(StyleContext);
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full fill-current"><path d={crests[look.crest][1]} /></svg>;
}
