let recoverHandler: (() => void) | undefined;

export function registerMiniappSession401Recovery(handler: () => void) {
  recoverHandler = handler;
}

export function recoverMiniappSessionFrom401() {
  recoverHandler?.();
}
