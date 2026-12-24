#!/usr/bin/env bash
# Crea dist/: programma di installazione per Windows (serve nsis), app.asar e update.json per gli aggiornamenti.
set -euo pipefail
cd "$(dirname "$0")/.."
P=${1:-win32}; OUT=${2:-dist}
npx electron-packager . NookBooth --platform="$P" --arch=x64 --out="$OUT/build" --overwrite --asar --icon=icon.ico \
  --ignore='^/(test|scripts|docs|dist|undefined|\.github|README|LEGGIMI|icon\.ico|\.gitignore)' \
  --app-copyright=NookLabs --win32metadata.CompanyName=NookLabs --win32metadata.FileDescription=NookBooth
D="$OUT/build/NookBooth-$P-x64"
cp "$D/resources/app.asar" "$OUT/app.asar"
if [ "$P" = win32 ]; then
  rm -rf "$OUT/build/NookBooth"; mv "$D" "$OUT/build/NookBooth"
  sed 's/$/\r/' LEGGIMI.txt > "$OUT/build/NookBooth/LEGGIMI.txt"
  O="$(cd "$OUT" && pwd)"
  makensis -V2 -INPUTCHARSET UTF8 -DVERSION="$(node -p 'require("./package.json").version')" \
    -DSRC="$O/build/NookBooth" -DICON="$PWD/icon.ico" -DOUT="$O/NookBooth-Installa.exe" scripts/installer.nsi
fi
node -e '
const fs=require("fs"),c=require("crypto"),p=require("./package.json"),o=process.argv[1];
const sha=(f)=>c.createHash("sha256").update(fs.readFileSync(o+f)).digest("hex"),exe="/NookBooth-Installa.exe";
fs.writeFileSync(o+"/update.json",JSON.stringify({version:p.version,sha256:sha("/app.asar"),setup:fs.existsSync(o+exe)?sha(exe):undefined,electron:p.devDependencies.electron.replace(/^\D*/,"").split(".")[0]}))' "$OUT"
