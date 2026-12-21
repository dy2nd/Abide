#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:?Set ANDROID_HOME}"
bt="${BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
platform="$sdk/platforms/android-35/android.jar"
out="$PWD/android/build"
: "${ABIDE_STORE:?Specify the signing keystore}" "${ABIDE_PASS_FILE:?Specify the password file}"
# The native WebView authorizes only this project. Avoid a broken or misconfigured APK.
node --input-type=module <<'CHECK'
import {loadEnv} from 'vite'
const env=loadEnv('pages',process.cwd())
if(env.VITE_SUPABASE_URL!=='https://mkraxwlphyhlyvalxvgl.supabase.co'||
   !/^sb_publishable_[A-Za-z0-9_-]+$/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY)){
 throw Error('Android requires the Abide Supabase URL and publishable key')
}
CHECK
mkdir -p "$out"
destination="$out/Abide.apk"
out=$(mktemp -d "$out/stage.XXXXXXXX")
trap 'rm -rf -- "$out"' EXIT
mkdir -p "$out"/{classes,dex,gen,assets,res/drawable}
cp -R android/res/. "$out/res/"
cp public/icon-192.png "$out/res/drawable/icon.png"
node_modules/.bin/vite build --mode pages --base ./ --outDir "$out/assets/Abide"
"$bt/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$bt/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml --java "$out/gen" -A "$out/assets" -o "$out/base.apk" "$out/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$bt/core-lambda-stubs.jar:$platform" -d "$out/classes" android/src/*.java "$out/gen/app/abide/vineyard/R.java"
jar cf "$out/app.jar" -C "$out/classes" .
"$bt/d8" --min-api 26 --lib "$platform" --output "$out/dex" "$out/app.jar"
(cd "$out/dex" && zip -q "$out/base.apk" classes.dex)
"$bt/zipalign" -f 4 "$out/base.apk" "$out/aligned.apk"
"$bt/apksigner" sign --ks "$ABIDE_STORE" --ks-pass "file:$ABIDE_PASS_FILE" --out "$out/Abide.apk" "$out/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$out/Abide.apk"
mv "$out/Abide.apk" "$destination"
echo "Signed APK at $destination"
