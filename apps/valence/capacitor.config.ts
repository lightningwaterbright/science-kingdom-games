import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.sciencekingdom.valence",
  appName: "Project Valence",
  webDir: "mobile/dist",
  backgroundColor: "#07090f",
  server: { errorPath: "webview-outdated.html" },
  android: { minWebViewVersion: 111 },
  plugins: {
    // edge-to-edge; injects --safe-area-inset-* for notches, cutouts and the keyboard
    SystemBars: { insetsHandling: "css", style: "DARK", initialViewportFitValueHint: "cover" },
    // hidden by the app on first paint; the timeout is only a safety net
    SplashScreen: { launchShowDuration: 3000, launchAutoHide: true, launchFadeOutDuration: 250, backgroundColor: "#07090f", showSpinner: false },
  },
};

export default config;
