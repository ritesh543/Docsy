#!/usr/bin/env sh
set -eu
base=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
cd "$base/android"

if [ ! -s ../web-build/Docsy.html ]; then
    python3 ../scripts/bundle.py
fi

mode=${1:-debug}
case "$mode" in
    debug) task=assembleDebug ;;
    release) task=bundleRelease ;;
    test) task=connectedDebugAndroidTest ;;
    *) printf '%s\n' 'Usage: scripts/android-build.sh [debug|release|test]' >&2; exit 2 ;;
esac

if [ -x ./gradlew ]; then
    exec ./gradlew --no-daemon ":app:$task"
fi

if ! command -v gradle >/dev/null 2>&1; then
    printf '%s\n' 'Install Gradle 8.13 and Android SDK Platform 36, or build the android directory in Android Studio.' >&2
    exit 1
fi
exec gradle --no-daemon ":app:$task"
