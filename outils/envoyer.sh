#!/bin/bash
# bash outils/envoyer.sh DOSSIER_DE_LA_VERSION_EN_LIGNE VERSION
# A lancer juste apres une mise a jour du jeu. Graphify reindexe tout seul apres l'envoi.
set -e
D=$(realpath "$1"); cd "$(dirname "$0")/.."
git pull -q --ff-only
for f in index.html $(ls *.js); do [ -f "$D/$f" ] || { echo "manque $f"; exit 1; }; done
cp "$D/index.html" "$D"/*.js .
python3 outils/extraire.py
echo "$2" > VERSION
git add -A; git diff --cached --quiet && { echo "deja a jour"; exit 0; }
git commit -qm "Version $2"; git push -q origin main; git log --oneline -1
