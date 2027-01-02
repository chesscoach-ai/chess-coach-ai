import { describe, expect, it } from "vitest";
import { reaction } from "./reaction";

describe("Nox après la partie", () => {
  it.each([
    ["1-0", "white", "win"], ["1-0", "black", "loss"],
    ["0-1", "black", "win"], ["0-1", "white", "loss"],
    ["1/2-1/2", "black", "draw"], ["1/2-1/2", undefined, "draw"],
    [null, "white", "neutral"], ["0-1", undefined, "shared"],
  ] as const)("%s / %s → %s", (result, side, expected) => {
    expect(reaction(result, side)).toBe(expected);
  });
});
