import { expect, it, vi } from "vitest";
import { academyBack, androidBack } from "./back";

it("ferme la boîte de dialogue avant de quitter la leçon puis respecte l’historique", () => {
  const requestClose = vi.fn();
  const back = vi.fn();
  const minimize = vi.fn();
  const page = Object.assign(new EventTarget(), {
    querySelector: vi.fn().mockReturnValueOnce({ requestClose }),
    defaultView: { history: { back } },
  });
  const press = (history: boolean) => androidBack(history, page as unknown as Document, minimize);
  page.addEventListener(academyBack, e => e.preventDefault(), { once: true });
  press(true);
  expect(requestClose).toHaveBeenCalledOnce();
  press(true);
  expect(back).not.toHaveBeenCalled();
  expect(minimize).not.toHaveBeenCalled();
  press(true);
  expect(back).toHaveBeenCalledOnce();
  press(false);
  expect(minimize).toHaveBeenCalledOnce();
});
