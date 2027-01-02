// The full-viewport dialog also works in browsers without the Fullscreen API.
let owner = false;

export function expandGame() {
  if (!document.fullscreenEnabled || document.fullscreenElement) return;
  owner = true;
  void document.documentElement.requestFullscreen().then(() => {
    if (!owner) collapseGame();
  }).catch(() => { owner = false; });
}

export function collapseGame() {
  owner = false;
  if (document.fullscreenElement === document.documentElement) {
    void document.exitFullscreen().catch(() => {});
  }
}

export function releaseGame() {
  if (owner) collapseGame();
}
