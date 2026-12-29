#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DESK="$ROOT/desktop"
REL="$ROOT/releases"
STAGE="$DESK/build"
VER="4.0.0"

echo "1) Syncing web/ assets into desktop/assets/game/..."
rm -rf "$DESK/assets/game" "$STAGE"
mkdir -p "$DESK/assets/game" "$REL" "$STAGE"
cp -rf "$ROOT/web/"* "$DESK/assets/game/"

echo "2) Packaging itch.io HTML5 zip (index.html at archive root)..."
rm -f "$REL/HoldAndHustle-v${VER}-web-itchio.zip"
(cd "$ROOT/web" && zip -r -9 "$REL/HoldAndHustle-v${VER}-web-itchio.zip" . -x "*.DS_Store")

echo "3) Building Windows x64 single-file executable..."
(cd "$DESK" && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 \
  go build -trimpath -ldflags="-s -w -H=windowsgui" \
  -o "$REL/HoldAndHustle-v${VER}-windows-x64.exe" .)

echo "4) Building Linux x64 bundle..."
mkdir -p "$STAGE/linux"
(cd "$DESK" && GOOS=linux GOARCH=amd64 CGO_ENABLED=0 \
  go build -trimpath -ldflags="-s -w" \
  -o "$STAGE/linux/HoldAndHustle" .)
"$STAGE/linux/HoldAndHustle" --smoke-test
cat > "$STAGE/linux/README.txt" << 'TXT'
Hold & Hustle v4.0.0 (Linux x64 — Offline)
Run: ./HoldAndHustle
Opens in a borderless portrait window using Chrome/Chromium/Edge/Brave (or your default browser).
TXT
tar -C "$STAGE/linux" -czf "$REL/HoldAndHustle-v${VER}-linux-x64.tar.gz" HoldAndHustle README.txt

build_mac() {
  local arch="$1"
  local label="$2"
  local app="$STAGE/mac-${arch}/Hold & Hustle.app"
  mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
  (cd "$DESK" && GOOS=darwin GOARCH="$arch" CGO_ENABLED=0 \
    go build -trimpath -ldflags="-s -w" \
    -o "$app/Contents/MacOS/HoldAndHustle" .)
  chmod +x "$app/Contents/MacOS/HoldAndHustle"
  cat > "$app/Contents/Info.plist" << 'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Hold &amp; Hustle</string>
  <key>CFBundleDisplayName</key><string>Hold &amp; Hustle</string>
  <key>CFBundleIdentifier</key><string>com.holdandhustle.game</string>
  <key>CFBundleVersion</key><string>7</string>
  <key>CFBundleShortVersionString</key><string>4.0.0</string>
  <key>CFBundleExecutable</key><string>HoldAndHustle</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST
  cat > "$STAGE/mac-${arch}/README-macOS.txt" << 'TXT'
Hold & Hustle v4.0.0 (macOS — Offline, Unsigned)
Because this build is not Apple-notarized:
1. Move "Hold & Hustle.app" to Applications.
2. Right-click -> Open (first launch only) to bypass Gatekeeper warning.
TXT
  tar -C "$STAGE/mac-${arch}" -czf "$REL/HoldAndHustle-v${VER}-macos-${label}.tar.gz" "Hold & Hustle.app" README-macOS.txt
}

echo "5) Building macOS Apple Silicon (arm64) & Intel (x64) .app bundles..."
build_mac arm64 arm64
build_mac amd64 x64

echo "6) Cleaning staging dirs..."
rm -rf "$DESK/assets" "$STAGE"

echo "=== RELEASE ARTIFACTS ==="
ls -lh "$REL"
