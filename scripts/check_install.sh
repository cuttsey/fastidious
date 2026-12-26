#!/usr/bin/env bash
# Installs Fastidious into an empty folder, leaves the repository behind and does what a new person's first session
# would do. It proves an installed copy is whole: nothing it needs is only in the repository or in one machine's setup.
#
#   npm install --no-save playwright pngjs && npx playwright install chromium
#   scripts/check_install.sh
set -euo pipefail
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
NODE_PATH="${NODE_PATH:-}:$repo/node_modules:$(npm root -g)"; export NODE_PATH
room="$(mktemp -d)"
trap 'rm -rf "$room"' EXIT
CLAUDE_SKILLS_DIR="$room/claude/skills" "$repo/install.sh" >"$room/install.log" 2>&1 || { cat "$room/install.log"; exit 1; }
sk="$room/claude/skills"; mkdir "$room/work"; cd "$room/work"
say() { printf 'ok    %s\n' "$1"; }

python3 "$sk/fastidious/scripts/catalogue.py" "a cold brew coffee in a can" | grep -q Style; say "the catalogue answers a sentence"
python3 "$sk/fastidious/scripts/direct.py" "a cold brew coffee in a can" --start site >/dev/null
[ -s site/index.html ] && [ -s site/scene-stage.js ]; say "a moving page starts from a sentence"
for f in fastidious/references/showpieces/jjan.jpg asset-director/references/picture-recipes.md; do [ -s "$sk/$f" ]; done; say "the standard's pictures and recipes are there"
for f in printed-can/dist/printed-can.js sound-kit/src/sound-kit.js scene-stage/src/scene-stage.js; do [ -s "$sk/../parts/$f" ]; done; say "the parts library is there"
echo '{"shots":[{"name":"first","prompt":"A can","resolution":"2K"}]}' >shots.json
python3 "$sk/asset-director/scripts/pictures.py" make shots.json --limit 1 --dry | grep -q "would make first"; say "the picture maker plans without spending"
node "$sk/supermock/scripts/shoot.mjs" site/index.html --w 800 --h 500 --out still.png >/dev/null
[ -s still.png ]; say "supermock takes a picture by itself"
code=0; python3 "$sk/fastidious/scripts/gates.py" "$repo/examples/tide-boat" --only standard,tells --out gates >gates.log 2>&1 || code=$?
[ "$code" = 1 ] && grep -q "standard" gates.log || { cat gates.log; exit 1; }; say "the gates run, and hold an ordinary page to the standard"
echo "check_install: a fresh copy is whole"
