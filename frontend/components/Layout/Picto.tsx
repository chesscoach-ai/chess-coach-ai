const paths = {
  play: "M5 5Q5 2 8 4L20 11Q22 12 20 13L8 20Q5 22 5 19Z",
  progress: "M3 20 10 6l4 8 3-5 5 11Z M10 7V2l6 1-6 2 M7 12l3 2 2-2",
  clan: "M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M12 7l1.5 3 3.5.5-2.5 2.4.6 3.5-3.1-1.6-3.1 1.6.6-3.5L7 10.5l3.5-.5Z",
  coach: "M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M7 13l3-4 2 3 3-4",
  ai: "M12 6V3m-2 0h4 M6 6h12q3 0 3 4v6q0 4-4 4H7q-4 0-4-4v-6q0-4 3-4Z M8 11v2m8-2v2m-6 3q2 2 4 0",
  online: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 2Q3 12 12 22Q21 12 12 2 M2 12h20",
  friend: "M13 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M2 21v-2q0-4 6-4t6 4v2 M16 11h6m-3-3v6",
  local: "M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1Z M3 9h18M3 15h18M9 3v18m6-18v18",
  history: "M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2",
  development: "M12 21V4m-6 6 6-6 6 6M4 21V15m16 6v-6",
  king_safety: "M3 7l5 5 4-8 4 8 5-5-3 10H6ZM6 21h12",
  hanging_pieces: "M12 3 2 21h20ZM12 10v4m0 3v.2",
  forks: "M12 21v-8L4 5m8 8 8-8M4 11V5h6m4 0h6v6",
  calculation: "M4 7h6M7 4v6m7-3h6M4 15l6 6m0-6-6 6m10-6h6m-6 5h6",
  material: "M3 8h17l-5-5M21 16H4l5 5",
  positioning: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6",
  endgame: "M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1",
};

export type SymbolName = keyof typeof paths;

export default function Picto({ name, size = 24 }: { name: SymbolName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
    fill="currentColor" fillOpacity=".15" stroke="currentColor" strokeWidth="1.85"
    strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}
