import { statSync } from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";
export const metadata = { title: "Project Valence for Android" };

export default function AndroidDownloadPage() {
  let size: string | null = null;
  try {
    const bytes = statSync(path.join(process.cwd(), "public/download/project-valence.apk")).size;
    size = `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  } catch {
    size = null;
  }

  const steps = [
    "Open this page on your Android phone and tap Download APK.",
    "Open the downloaded file. Android asks to allow installs from this browser: tap Settings, turn on “Allow from this source”, then go back.",
    "Tap Install. If Play Protect warns about an unknown developer, choose “More details” → “Install anyway” (it is a test-signed build).",
    "Open Project Valence. It works in airplane mode.",
  ];

  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon-512.png" alt="Project Valence app icon" width={96} height={96} className="rounded-2xl border border-white/10" />
      <h1 className="mt-4 font-display text-2xl font-bold">Project Valence for Android</h1>
      <p className="mt-1 text-sm text-parchment-200/70">Version 1.0.0 · Android 7.0 or newer · Android System WebView 111+ · offline</p>

      {size ? (
        <a
          href="/download/project-valence.apk"
          download
          className="mt-6 inline-flex min-h-12 items-center rounded-xl border border-acid-400/60 bg-acid-400/15 px-6 py-3 font-semibold text-acid-400"
        >
          ⬇ Download APK ({size})
        </a>
      ) : (
        <p className="mt-6 text-gold-400">No APK has been built yet. Run scripts/build-apk.sh.</p>
      )}

      <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-parchment-100/85">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="mt-6 text-sm">
        <a href="/" className="text-spark-300 underline">
          Play in the browser instead
        </a>
      </p>
    </main>
  );
}
