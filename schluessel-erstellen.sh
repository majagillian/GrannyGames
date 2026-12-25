#!/usr/bin/env bash
# Erstellt einmalig den Signaturschlüssel. Alles landet im Ordner "geheim", der nie ins Repository kommt.
set -euo pipefail
cd "$(dirname "$0")"
if [ -e geheim/grannygames.jks ]; then
  echo "Es gibt schon einen Schlüssel im Ordner geheim. Ich überschreibe ihn nicht."
  exit 1
fi
command -v keytool >/dev/null || { echo "Hier fehlt Java (keytool). Nimm am besten GitHub Codespaces, siehe docs/SCHLUESSEL.md."; exit 1; }
umask 077
mkdir -p geheim
export PASSWORT="$(head -c 400 /dev/urandom | LC_ALL=C tr -dc 'A-HJ-NP-Za-km-z2-9' | cut -c1-28)"
keytool -genkeypair -keystore geheim/grannygames.jks -storetype PKCS12 -alias grannygames \
  -keyalg RSA -keysize 4096 -validity 18250 -dname "CN=GrannyGames" -storepass:env PASSWORT -keypass:env PASSWORT 2>/dev/null
base64 < geheim/grannygames.jks | tr -d '\n' > geheim/SCHLUESSEL_BASE64.txt
printf '%s' "$PASSWORT" > geheim/SCHLUESSEL_PASSWORT.txt
keytool -list -v -keystore geheim/grannygames.jks -storepass:env PASSWORT | grep 'SHA256:' | sed 's/.*SHA256: //' > geheim/FINGERABDRUCK_SHA256.txt
echo "Fertig. Im Ordner geheim liegen jetzt vier Dateien. Weiter geht es in docs/SCHLUESSEL.md, Schritt 3."
