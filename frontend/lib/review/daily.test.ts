import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { dailyRotation } from "./daily";
import { retention, type SavedMoment } from "./saved";

const today = new Date(2026, 2, 29, 1);
const savedAt = today.getTime() - 86400000;
const first: SavedMoment = { version: 1, savedAt, fen: new Chess().fen(), played: "e2e4", solution: "d2d4" };
const second = { ...first, savedAt: savedAt - 1, solution: "g1f3" };

describe("révision du jour", () => {
  it("ignore les positions expirées, futures ou illégales", () => {
    expect(dailyRotation([
      { ...first, savedAt: today.getTime() - retention },
      { ...first, savedAt: today.getTime() + 1 },
      { ...first, solution: "e2e5" },
    ], today)).toEqual([]);
  });

  it("propose uniquement les positions fournies par le compte", () => {
    expect(dailyRotation([], today)).toEqual([]);
    expect(dailyRotation([second], today)).toEqual([second]);
  });

  it("reste stable dans la journée puis alterne sans modifier la collection", () => {
    const items = [first, second];
    const current = dailyRotation(items, today);
    expect(dailyRotation(items, new Date(2026, 2, 29, 23))).toEqual(current);
    expect(dailyRotation(items, new Date(2026, 2, 30))).toEqual([...current].reverse());
    expect(items).toEqual([first, second]);
  });
});
