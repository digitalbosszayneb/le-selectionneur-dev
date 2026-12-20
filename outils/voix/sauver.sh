#!/usr/bin/env bash
# Ajout des seules prises validées. Aucun push, aucune suppression, aucun autre fichier indexé.
set -eu
cd "$(dirname "$0")/../.."
origine=$(git remote get-url origin)
[[ "${origine%.git}" == *digitalbosszayneb/le-selectionneur-dev && "$(git branch --show-current)" == codex/dede-stabilite ]] || exit 2
if command -v flock >/dev/null; then
  exec 9>"$(git rev-parse --git-dir)/prises.lock"
  flock 9
fi
node outils/voix/relier.js "$1"
if git diff --quiet -- voix/voix.js; then exit 0; fi
"${PYTHON:-python3}" outils/voix/verifier.py
"${PYTHON:-python3}" outils/voix/relecture.py
fichiers=(voix/voix.js outils/voix/pack/{valides.jsonl,manquants.json,controle.csv,relecture.csv})
while read -r fichier; do fichiers+=("$fichier"); done < <(git ls-files --others --exclude-standard -- 'voix/d2_*.mp3')
git add -- "${fichiers[@]}"
git -c user.name=Codex -c user.email=codex@openai.com commit --only -m "Voix dev : sauvegarder les nouvelles prises contrôlées de Dédé" -- "${fichiers[@]}"
