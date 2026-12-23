#!/usr/bin/env bash
# Crea dist/: zip completo per Windows, app.asar e update.json per gli aggiornamenti.
set -euo pipefail
cd "$(dirname "$0")/.."
P=${1:-win32}; OUT=${2:-dist}
npx electron-packager . NookBooth --platform="$P" --arch=x64 --out="$OUT/build" --overwrite --asar --icon=icon.ico \
  --ignore='^/(test|scripts|dist|\.github|README|LEGGIMI|icon\.ico|\.gitignore)' \
  --app-copyright=NookLabs --win32metadata.CompanyName=NookLabs --win32metadata.FileDescription=NookBooth
D="$OUT/build/NookBooth-$P-x64"
cp "$D/resources/app.asar" "$OUT/app.asar"
node -e '
const fs=require("fs"),c=require("crypto"),p=require("./package.json"),o=process.argv[1];
const sha256=c.createHash("sha256").update(fs.readFileSync(o+"/app.asar")).digest("hex");
fs.writeFileSync(o+"/update.json",JSON.stringify({version:p.version,sha256,electron:p.devDependencies.electron.replace(/^\D*/,"").split(".")[0]}))' "$OUT"
if [ "$P" = win32 ]; then
  rm -rf "$OUT/build/NookBooth"; mv "$D" "$OUT/build/NookBooth"
  sed 's/$/\r/' LEGGIMI.txt > "$OUT/build/NookBooth/LEGGIMI.txt"
  rm -f "$OUT/NookBooth-Windows.zip"; Z="$(cd "$OUT" && pwd)/NookBooth-Windows.zip"
  (cd "$OUT/build" && zip -qr9 "$Z" NookBooth)
fi
