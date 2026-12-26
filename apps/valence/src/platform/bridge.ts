/**
 * Platform bridge. The game only talks to this interface; the Android build
 * (mobile/native.ts) swaps in Capacitor implementations at start-up, so the
 * web build never imports a native plugin.
 */
export type HapticKind = "success" | "error" | "light" | "heavy";

export interface PlatformBridge {
  /** true inside the installed Android app (no server, no cloud features) */
  native: boolean;
  haptic(kind: HapticKind): void;
  /** called after every save so native storage can mirror localStorage */
  persist(json: string): void;
  exportFile(filename: string, contents: string): Promise<void>;
  /** register the hardware back button; return false to let the OS minimise */
  onBack(handler: () => boolean): () => void;
}

const webBridge: PlatformBridge = {
  native: false,
  haptic(kind) {
    if (typeof navigator === "undefined" || !navigator.vibrate) return;
    // browsers reject vibration before the first user gesture
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate(kind === "error" ? [30, 40, 30] : kind === "heavy" ? [60, 30, 90] : 15);
  },
  persist() {},
  async exportFile(filename, contents) {
    const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  onBack() {
    return () => {};
  },
};

let current: PlatformBridge = webBridge;

export const platform = (): PlatformBridge => current;

export function setPlatform(next: PlatformBridge) {
  current = next;
}
