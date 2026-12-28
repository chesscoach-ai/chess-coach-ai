import { currentMoments, type SavedMoment } from "./saved";

// Calendar days, including 23- and 25-hour days. No review history is inferred.
export function dailyRotation(items: SavedMoment[], now: Date) {
  const valid = currentMoments(items, now.getTime());
  if (!valid.length) return [];
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  const start = day % valid.length;
  return valid.slice(start).concat(valid.slice(0, start));
}
