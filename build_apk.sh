#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_HOME:-/opt/android-sdk}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
APP="$ROOT/android/app"
OUT="$ROOT/build_apk"
KS="$ROOT/android/debug.keystore"

echo "1) Syncing web game assets + offline MP3 voices..."
rm -rf "$APP/src/main/assets/game"
mkdir -p "$APP/src/main/assets/game"
cp -rf "$ROOT/web/"* "$APP/src/main/assets/game/"

rm -rf "$OUT"
mkdir -p "$OUT/compiled_res" "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "2) Compiling resources..."
"$BT/aapt2" compile --dir "$APP/src/main/res" -o "$OUT/compiled_res/res.zip"

echo "3) Linking manifest, resources, and assets (v10.0.0 / code 13 / -0 mp3)..."
"$BT/aapt2" link \
  --manifest "$APP/src/main/AndroidManifest.xml" \
  -I "$JAR" \
  -A "$APP/src/main/assets" \
  -0 mp3 \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code 13 \
  --version-name "10.0.0" \
  -o "$OUT/unsigned.apk" \
  "$OUT/compiled_res/res.zip"

echo "4) Compiling Java sources..."
javac --release 11 -classpath "$JAR" -d "$OUT/classes" \
  "$APP/src/main/java/com/holdandhustle/game/MainActivity.java" \
  "$OUT/gen/com/holdandhustle/game/R.java"

echo "5) Dexing bytecode..."
"$BT/d8" --lib "$JAR" --min-api 24 --output "$OUT/dex" \
  $(find "$OUT/classes" -name "*.class")

echo "6) Packaging classes.dex & aligning..."
python3 - << PY
import zipfile, shutil
shutil.copy2("$OUT/unsigned.apk", "$OUT/with_dex.apk")
with zipfile.ZipFile("$OUT/with_dex.apk", "a", compression=zipfile.ZIP_DEFLATED) as z:
    z.write("$OUT/dex/classes.dex", "classes.dex")
PY
"$BT/zipalign" -f -p 4 "$OUT/with_dex.apk" "$OUT/aligned.apk"

echo "7) Signing HoldAndHustle.apk (v2+v3 using persistent keystore)..."
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v -keystore "$KS" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Hold and Hustle,O=IndieGame,C=US" >/dev/null 2>&1
fi

"$BT/apksigner" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
  --out "$ROOT/HoldAndHustle.apk" "$OUT/aligned.apk"

"$BT/apksigner" verify --verbose "$ROOT/HoldAndHustle.apk"
echo "=== DONE ==="
ls -lh "$ROOT/HoldAndHustle.apk"
