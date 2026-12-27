export const NOX_ONBOARDING_STORAGE_KEY = "knightly:beta:onboarding:v1";

export const NOX_START_OPTIONS = [
  {
    id: "learn",
    title: "Découvrir avec Nox",
    description: "Essaie une première position et découvre les idées du jeu.",
    href: "/?mode=progression",
  },
  {
    id: "play",
    title: "Jouer une partie",
    description: "Choisis le niveau de ton adversaire virtuel.",
    href: "/?mode=multiplayer&kind=ai",
  },
] as const;

export type NoxStartOption = (typeof NOX_START_OPTIONS)[number];

/** Never interrupt an invitation, a resumed activity or a DEV ritual preview. */
export function shouldShowNoxOnboarding(
  search: URLSearchParams,
  hasSeen: boolean,
  environment: string,
): boolean {
  if (environment !== "production") {
    if (search.has("ritualPreview")) return false;
    if (search.get("onboarding") === "1") return true;
  }
  if (["mode", "kind", "focus", "invite"].some((key) => search.has(key))) return false;
  return !hasSeen;
}
