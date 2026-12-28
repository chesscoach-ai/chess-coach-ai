export const NOX_ONBOARDING_STORAGE_KEY = "knightly:beta:onboarding:v1";

export const NOX_START_OPTIONS = [
  {
    id: "first",
    title: "Je n’ai jamais joué",
    description: "Joue ton premier coup avec moi.",
    href: "/academy?start=first",
  },
  {
    id: "learn",
    title: "Je connais quelques pièces",
    description: "Choisis une leçon dans l’Académie.",
    href: "/academy",
  },
  {
    id: "play",
    title: "Je sais déjà jouer",
    description: "Joue contre l’ordinateur à ton niveau.",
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
