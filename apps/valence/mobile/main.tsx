/** Android entry point: the same game components as the web app, booted offline. */
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/greek-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/jetbrains-mono/greek-400.css";
import "../src/app/globals.css";

import { SplashScreen } from "@capacitor/splash-screen";
import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { GameShell } from "@/components/GameShell";
import { boot } from "./native";

/** A render crash must never leave a blank screen on a phone with no dev tools. */
class CrashGuard extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: Error) {
    return { error: e.message };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{ padding: 32, textAlign: "center" }}>
        <h1>Something broke in the lab.</h1>
        <p style={{ opacity: 0.7, margin: "12px 0" }}>Your progress is saved. {this.state.error}</p>
        <button type="button" onClick={() => location.reload()} style={{ padding: "12px 24px", border: "1px solid #37cdf2", borderRadius: 8 }}>
          Restart
        </button>
      </div>
    );
  }
}

async function start() {
  try {
    await boot();
  } catch (e) {
    console.error("native boot failed", e);
  }
  createRoot(document.getElementById("root")!).render(
    <CrashGuard>
      <GameShell cloudSaves={[]} />
    </CrashGuard>,
  );
  requestAnimationFrame(() => requestAnimationFrame(() => void SplashScreen.hide().catch(() => {})));
}

void start();
