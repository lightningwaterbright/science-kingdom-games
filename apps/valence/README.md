# Project: Valence (web + Android)

One codebase, two targets: the Next.js web app and an offline Android app built with Capacitor 8.

## Why a wrapper and not Godot 4

The game is mostly text, tables, forms and 2D canvas diagrams: 19 labs, 191 problem generators and 8 puzzle types.
A Godot port would mean rewriting all of it in GDScript, with a fresh chance of chemistry and physics bugs, and a
second codebase to maintain. Rich chemical notation, scrolling reference tables and soft-keyboard entry are also
easier in a WebView than in Godot's Control nodes. Capacitor supplies what Android needs on top: haptics, a real
save file, the back button, splash and icon, and a fully bundled offline app.

Godot would be worth it if the game became shader- or particle-heavy, needed real-time 3D, or had to hold frame
rate with thousands of objects. Performance has not yet been measured on a physical phone.

## Layout

```
src/
  components/        UI shared by web and Android (GameShell, ChapterRunner, ArenaModal, CraftingPuzzle, ...)
    sims/            canvas labs; common.tsx is the render loop + touch input
  data/
    chapters/        Ch.1-25 (typed data: dialogue, formulas, hints, problems, bosses)
    packs/           add chapters as plain .json (loader.ts, example-chapter.json)
  engine/            save, audio synth, haptics/shake/particles, sig figs, RNG
  platform/bridge.ts the only interface the game uses to reach the device
  app/               Next.js web app, /android download page, /api/selftest content checker
mobile/              Android entry: index.html, main.tsx, native.ts (Capacitor), vite.config.mts, assets/
android/             generated native project (manifest, Gradle, icons, debug.keystore)
capacitor.config.ts  app id, name, splash, safe-area handling
scripts/build-apk.sh one-command APK build
```

## Export settings

| Setting | Value | Where |
|---|---|---|
| Package name | `com.sciencekingdom.valence` | `android/app/build.gradle`, `capacitor.config.ts` |
| App name | Project Valence | `android/app/src/main/res/values/strings.xml` |
| Version | 1.0.0 (versionCode 1) | `android/app/build.gradle` |
| min / target / compile SDK | 24 / 36 / 36 | `android/variables.gradle` |
| Minimum WebView | 111 (required by Tailwind 4) | `capacitor.config.ts` |
| Permissions | `INTERNET` (template default, unused), `VIBRATE` | `AndroidManifest.xml` |
| Orientation | follows the device | (not locked) |
| Icon and splash | generated from `mobile/assets/icon.svg` | `node mobile/assets/make-icons.mjs` |

## Build and install the APK

The repository does not include a prebuilt APK. Build one locally with the script below; it will also be available from `/android` when the web app is running.

1. Get the file onto the phone: download it from `/android`, or copy it by USB.
2. Tap it, allow "Install unknown apps" for that browser or file manager, then Install.

Or with USB debugging on (Settings > About phone > tap Build number 7 times > Developer options > USB debugging):

```
adb install -r public/download/project-valence.apk
```

## Build it yourself

Needs Node 22+, JDK 21 and the Android SDK (Platform 36, Build-Tools). Android Studio Otter (2025.2.1) or newer
includes the last two.

**macOS / Linux**
```
npm install
export ANDROID_HOME="$HOME/Android/Sdk"          # macOS: ~/Library/Android/sdk
export JAVA_HOME=/path/to/jdk-21                 # Android Studio's bundled "jbr" folder works
./scripts/build-apk.sh
```

**Windows (PowerShell)**
```
npm install
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
npx vite build --config mobile/vite.config.mts
npx cap sync android
cd android; .\gradlew.bat assembleDebug
```
The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

**Android Studio**: run the `vite build` and `cap sync` lines, then `npx cap open android` and choose
Build > Build App Bundle(s) / APK(s) > Build APK(s).

After any change to the game, rebuild and reinstall over the top. The save is kept because the signing key is the
same. Raise `versionCode` for each version you hand to someone else.

For the Play Store, create your own private keystore and build a signed bundle (`./gradlew bundleRelease` with a
`release` signing config). Never publish with the committed debug key.

## Saves

`savegame.json` in app-private storage (with `.tmp` and `.bak` copies), mirrored with WebView storage. Includes XP,
stars, badges, inventions and a mid-chapter checkpoint. Menu > Blueprint > export/import moves it between devices.
Uninstalling the app deletes it unless Android backup restores it.

## Adding a chapter

Copy `src/data/packs/example-chapter.json`, give it id 26+, register it in `src/data/packs/index.ts`, rebuild.
Problems use variables and formulas (`"answer": "m / 249.69 * 5 * 18.02"`), so no code is needed.

## Phone checklist (not testable without a device)

- Launcher icon and splash look right
- Vibration on right and wrong answers
- Volume keys change game volume
- Back button: closes codex/menu, returns to map, then minimises
- Nothing hidden under the notch or gesture bar, in both orientations
- Keyboard does not cover the answer box
- Force-stop mid-chapter, reopen: it resumes
- Export save opens the share sheet
- Labs feel smooth
