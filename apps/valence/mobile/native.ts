/** Capacitor implementation of the platform bridge. */
import { App } from "@capacitor/app";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { Share } from "@capacitor/share";
import { audio } from "@/engine/audio";
import { SAVE_KEY } from "@/engine/save";
import { setPlatform, type HapticKind } from "@/platform/bridge";

/* ───────── save file: app-private storage, the Android equivalent of user://savegame.json ───────── */

const SAVE = "savegame.json";
const TEMP = "savegame.tmp";
const BACKUP = "savegame.bak.json";
const dir = Directory.Data;

interface Snapshot {
  json: string;
  updatedAt: number;
}

function parse(json: string | null): Snapshot | null {
  if (!json) return null;
  try {
    const s = JSON.parse(json) as { version?: number; updatedAt?: number };
    return s.version === 1 ? { json, updatedAt: s.updatedAt ?? 0 } : null;
  } catch {
    return null;
  }
}

async function read(path: string): Promise<Snapshot | null> {
  try {
    const file = await Filesystem.readFile({ path, directory: dir, encoding: Encoding.UTF8 });
    return parse(String(file.data));
  } catch {
    return null;
  }
}

const ignore = () => {};

/** write → back up → swap, so a kill mid-write can never corrupt the only copy */
async function writeSave(json: string) {
  await Filesystem.writeFile({ path: TEMP, data: json, directory: dir, encoding: Encoding.UTF8 });
  if (await read(SAVE)) {
    await Filesystem.deleteFile({ path: BACKUP, directory: dir }).catch(ignore);
    await Filesystem.copy({ from: SAVE, to: BACKUP, directory: dir, toDirectory: dir }).catch(ignore);
  }
  await Filesystem.deleteFile({ path: SAVE, directory: dir }).catch(ignore);
  await Filesystem.rename({ from: TEMP, to: SAVE, directory: dir, toDirectory: dir });
}

let pending: string | null = null;
let chain: Promise<void> = Promise.resolve();
let timer = 0;

function flush() {
  window.clearTimeout(timer);
  const json = pending;
  pending = null;
  if (json) chain = chain.then(() => writeSave(json)).catch((e) => console.error("save failed", e));
}

function persist(json: string) {
  pending = json;
  window.clearTimeout(timer);
  timer = window.setTimeout(flush, 250);
}

/** Newest of (WebView storage, save file) wins; either one alone is enough. */
async function hydrate() {
  const disk = (await read(SAVE)) ?? (await read(TEMP)) ?? (await read(BACKUP));
  const local = parse(window.localStorage.getItem(SAVE_KEY));
  if (disk && (!local || disk.updatedAt > local.updatedAt)) window.localStorage.setItem(SAVE_KEY, disk.json);
  else if (local) persist(local.json);
}

/* ───────── haptics, export, back button, lifecycle ───────── */

function haptic(kind: HapticKind) {
  const task =
    kind === "success" ? Haptics.notification({ type: NotificationType.Success })
    : kind === "error" ? Haptics.notification({ type: NotificationType.Error })
    : Haptics.impact({ style: kind === "heavy" ? ImpactStyle.Heavy : ImpactStyle.Light });
  task.catch(ignore);
}

let backHandler: (() => boolean) | null = null;

export async function boot() {
  document.documentElement.classList.add("native");

  setPlatform({
    native: true,
    haptic,
    persist,
    async exportFile(filename, contents) {
      const { uri } = await Filesystem.writeFile({ path: filename, data: contents, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: "Project Valence save", files: [uri] });
    },
    onBack(handler) {
      backHandler = handler;
      return () => {
        if (backHandler === handler) backHandler = null;
      };
    },
  });

  await App.addListener("backButton", () => {
    if (!backHandler?.()) void App.minimizeApp();
  }).catch(ignore);

  await App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) audio.resume();
    else {
      flush();
      audio.suspend();
    }
  }).catch(ignore);

  // keep the focused answer box visible above the on-screen keyboard
  window.addEventListener("focusin", (e) => {
    const el = e.target as HTMLElement;
    if (el.matches("input, textarea")) window.setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 320);
  });

  await hydrate();
}
