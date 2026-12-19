#!/usr/bin/env bash
# Signe l'APK avec TA clé (toujours la même, sinon Android refuse d'installer par-dessus l'ancienne).
set -euo pipefail
: "${KP:?Secret KEY_PASSPHRASE absent. Voir README, étape 3.}"
[ -f signing/atelier.p12 ] || { echo "Clé absente : lance d'abord le workflow « 1 · Créer la clé de signature »."; exit 1; }
BT="$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)"
UNSIGNED="$(ls android/app/build/outputs/apk/release/*.apk | head -1)"
mkdir -p out
"$BT/zipalign" -p -f 4 "$UNSIGNED" "$RUNNER_TEMP/aligned.apk"
"$BT/apksigner" sign --ks signing/atelier.p12 --ks-key-alias atelier \
  --ks-pass env:KP --key-pass env:KP --out out/atelier-3d.apk "$RUNNER_TEMP/aligned.apk"
"$BT/apksigner" verify --print-certs out/atelier-3d.apk
