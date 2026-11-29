#!/bin/sh
# Vor jeder Veröffentlichung ausführen: setzt eine neue Versionsnummer,
# damit geöffnete Apps die neue Version erkennen und selbst laden.
set -e
cd "$(dirname "$0")/.."
V=$(date -u +%Y-%m-%dT%H:%M:%S)
sed -i "s|<meta name=\"app-version\" content=\"[^\"]*\">|<meta name=\"app-version\" content=\"$V\">|" index.html
# Skripte und Stile mit Versionsnummer laden: so holt das Gerät garantiert die neuen Dateien
sed -i -E "s#(src=\"js/[^\"?]+\.js)\?v=[^\"]*\"#\1?v=$V\"#g; s#(href=\"css/[^\"?]+\.css)\?v=[^\"]*\"#\1?v=$V\"#g" index.html
printf '{ "version": "%s" }\n' "$V" > version.json
echo "Version $V"
