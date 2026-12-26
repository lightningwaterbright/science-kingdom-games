#!/usr/bin/env bash
# Builds an installable, debug-signed APK. Needs Node 22+, JDK 21 and the Android SDK (platform 36).
#   ANDROID_HOME=/path/to/Android/Sdk ./scripts/build-apk.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${ANDROID_HOME:-}" ] && [ ! -f android/local.properties ]; then
  echo "Set ANDROID_HOME to your Android SDK folder (Android Studio: Settings > Languages & Frameworks > Android SDK)." >&2
  exit 1
fi

npx vite build --config mobile/vite.config.mts
npx cap sync android
(cd android && ./gradlew assembleDebug)

mkdir -p public/download
cp android/app/build/outputs/apk/debug/app-debug.apk public/download/project-valence.apk
echo
echo "APK ready: public/download/project-valence.apk"
