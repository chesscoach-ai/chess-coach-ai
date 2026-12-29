export const palettes = [
  ["Lagon", "#5eead4"], ["Cosmos", "#b8a2ff"], ["Sakura", "#ff9dc9"],
  ["Mangue", "#ffc761"], ["Glacier", "#79ceff"], ["Jungle", "#ace875"],
] as const;

export const crests = [
  ["Étoile", "M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z"],
  ["Lune", "M14 1A11 11 0 1 0 23 15A10 10 0 0 1 14 1Z"],
  ["Cœur", "M12 22 3 13C-4 5 6-3 12 5 18-3 28 5 21 13Z"],
  ["Éclair", "M14 1 3 14H11L9 23 21 9H13Z"],
] as const;
export type Universe = { color: string; crest: number };
export const original: Universe = { color: palettes[0][1], crest: 0 };
export const universeKey = (scope: string | null) => scope ? "nox:universe:v1:" + scope : null;

export function decodeUniverse(raw: string | null): Universe {
  if (!raw) return original;
  try {
    const data = JSON.parse(raw);
    if (typeof data?.color === "string" && /^#[0-9a-f]{6}$/i.test(data.color)
        && Number.isInteger(data.crest) && crests[data.crest]) {
      return { color: data.color.toLowerCase(), crest: data.crest };
    }
  } catch { /* Invalid device preferences never prevent playing. */ }
  return original;
}

// Choose the higher WCAG contrast ratio against a solid custom button.
export function ink(color: string) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000" : "#fff";
}
