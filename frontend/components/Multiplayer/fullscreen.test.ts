import { afterEach, expect, it, vi } from "vitest";
import { expandGame, releaseGame } from "./fullscreen";

afterEach(() => {
  releaseGame();
  vi.unstubAllGlobals();
});

function display() {
  const root = { requestFullscreen: vi.fn().mockResolvedValue(undefined) };
  const page = { documentElement: root, fullscreenEnabled: true, fullscreenElement: null as typeof root | null,
    exitFullscreen: vi.fn().mockResolvedValue(undefined) };
  vi.stubGlobal("document", page);
  return page;
}

it("leaves a pre-existing fullscreen session untouched", () => {
  const page = display();
  page.fullscreenElement = page.documentElement;
  expandGame();
  releaseGame();
  expect(page.documentElement.requestFullscreen).not.toHaveBeenCalled();
  expect(page.exitFullscreen).not.toHaveBeenCalled();
});

it("allows a viewport-only game without native support", () => {
  const page = display();
  page.fullscreenEnabled = false;
  expandGame();
  expect(page.documentElement.requestFullscreen).not.toHaveBeenCalled();
});

it("exits if the browser confirms after the player has already reduced the board", async () => {
  const page = display();
  expandGame();
  releaseGame();
  page.fullscreenElement = page.documentElement;
  await Promise.resolve();
  expect(page.exitFullscreen).toHaveBeenCalledOnce();
});
