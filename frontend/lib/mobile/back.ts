export const academyBack = "nox:academy-back";

export function androidBack(canGoBack: boolean, page: Document, minimize: () => void) {
  const dialog = page.querySelector<HTMLDialogElement>("dialog[open]:not([data-inline])");
  if (dialog) {
    // Match Escape even on WebViews without requestClose().
    if (typeof dialog.requestClose === "function") dialog.requestClose();
    else if (dialog.dispatchEvent(new Event("cancel", { cancelable: true })) && dialog.open) dialog.close();
    return;
  }
  if (!page.dispatchEvent(new Event(academyBack, { cancelable: true }))) return;
  if (canGoBack) page.defaultView?.history.back();
  else minimize();
}
