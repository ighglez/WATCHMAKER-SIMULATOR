#!/usr/bin/env bash
# Builds release/WatchmakerSimulator-<platform>.zip from client/dist. Usage: tools/package_desktop.sh [win32-x64|linux-x64]
set -euo pipefail
cd "$(dirname "$0")/.."; V=45.8.3; P=${1:-win32-x64}; C=${ELECTRON_CACHE_DIR:-build/electron}; O=release/WatchmakerSimulator-$P
mkdir -p "$C" release; Z="electron-v$V-$P.zip"; U="https://github.com/electron/electron/releases/download/v$V"
[ -f "$C/$Z" ] || curl -fsSL -o "$C/$Z" "$U/$Z"
curl -fsSL "$U/SHASUMS256.txt" | grep " \*$Z\$" | (cd "$C" && sha256sum -c -)
rm -rf "$O"; mkdir -p "$O"; unzip -q "$C/$Z" -d "$O"; rm -f "$O/resources/default_app.asar"
mkdir -p "$O/resources/app"; cp desktop/main.cjs desktop/package.json client/dist/index.html "$O/resources/app/"
if [ "$P" = win32-x64 ]; then mv "$O/electron.exe" "$O/WatchmakerSimulator.exe"; else mv "$O/electron" "$O/watchmaker-simulator"; fi
[ "$P" = win32-x64 ] && (cd release && rm -f "$(basename "$O").zip" && zip -qr -6 "$(basename "$O").zip" "$(basename "$O")" && ls -la "$(basename "$O").zip") || true
