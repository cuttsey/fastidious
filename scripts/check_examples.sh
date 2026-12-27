#!/usr/bin/env bash
# Measures text contrast on every screen of the built examples with legibility-check.js, and uses the product
# interface example as a person would with interface-check.js. JOBS sets how many checks run at once (2).
#
#   npm install --no-save playwright pngjs && npx playwright install chromium
#   scripts/check_examples.sh                 all examples
#   scripts/check_examples.sh hollow-lane     one example
#
# The pages are served over HTTP because browsers block script modules on file:// pages.
set -euo pipefail
cd "$(dirname "$0")/.."

CHECK=plugins/fastidious/skills/fastidious/scripts/legibility-check.js
INTERFACE=plugins/fastidious/skills/interface-director/scripts/interface-check.js
STANDARD=plugins/fastidious/skills/fastidious/scripts/standard-check.js # the pages that set the standard must keep meeting it
KIN=plugins/fastidious/skills/fastidious/scripts/kin.py # and the ones restyled to stop looking alike must stay apart
PORT=${PORT:-8765}
JOBS=${JOBS:-2}
names=("$@")
[ ${#names[@]} -gt 0 ] || names=(kiln-and-co hollow-lane tidewater mallow-fenn tide-boat kestle-tern jjan jjan-brand-book purl ibid lump slow-bus menhir exposure)

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory examples >/dev/null 2>&1 &
server=$!
logs=$(mktemp -d)
trap 'kill "$server" 2>/dev/null || true; rm -rf "$logs"' EXIT
for _ in $(seq 50); do curl -fs -o /dev/null "http://127.0.0.1:$PORT/" && break; sleep 0.1; done
kill -0 "$server" 2>/dev/null || { echo "Could not serve the examples on port $PORT; set PORT to a free one."; exit 2; }

failed=0
pids=()
check() { # path, then options; runs in the background until finish
  local url="http://127.0.0.1:$PORT/$1" log="$logs/${#pids[@]}"; shift
  while [ "$(jobs -rp | wc -l)" -gt "$JOBS" ]; do sleep 0.5; done # the server is one of the jobs
  { echo "$url $*"; curl -fsS -o /dev/null "$url" && if [ "${TOOL:-}" = "$KIN" ]; then python3 "$KIN" check "$url" "$@"; else node "${TOOL:-$CHECK}" "$url" "$@"; fi; } >"$log" 2>&1 &
  pids+=($!)
}
finish() { # waits for this example's checks, prints them in order and records any failure
  local i
  for i in "${!pids[@]}"; do wait "${pids[$i]}" || failed=1; cat "$logs/$i"; done
  pids=()
}

open_menu="document.getElementById('menu-toggle').click()"
for name in "${names[@]}"; do
  echo "== $name"
  case "$name" in
    kiln-and-co)
      dark="document.documentElement.dataset.theme='dark'"; light="document.documentElement.dataset.theme='light'"
      check kiln-and-co/site/index.html --widths 390,820,1110,1440
      check kiln-and-co/site/index.html --widths 390 --heights 900 --full --setup "$dark ;; $light"
      check kiln-and-co/site/index.html --widths 1440 --heights 900 --full --setup "$dark"
      check kiln-and-co/site/index.html --widths 1440 --heights 900 --full --setup "$light" ;;
    hollow-lane)
      check hollow-lane/site/index.html
      check hollow-lane/site/index.html --widths 390,1440 --heights 900 --full ;;
    tidewater|mallow-fenn)
      page=parts-showcase-$name/index.html
      check "$page" --widths 390,820 --full
      check "$page" --widths 1110,1440 --full
      check "$page" --widths 390,1440 --heights 900 --setup "$open_menu" ;;
    tide-boat)
      sent="document.querySelector('#book button').click()"
      check tide-boat/index.html --widths 390,820,1110,1440 --full
      check tide-boat/index.html --widths 390,1440 --heights 900 --full --setup "$sent"
      TOOL=$INTERFACE check tide-boat/index.html ;;
    kestle-tern)
      check kestle-tern/site/index.html --widths 390,820
      check kestle-tern/site/index.html --widths 1110,1440
      TOOL=$INTERFACE check kestle-tern/site/index.html
      TOOL=$STANDARD check kestle-tern/site/index.html ;;
    jjan)
      check jjan/site/index.html --full --widths 390,820
      check jjan/site/index.html --full --widths 1110,1440
      TOOL=$INTERFACE check jjan/site/index.html
      TOOL=$STANDARD check jjan/site/index.html ;;
    jjan-brand-book)
      check jjan-brand-book/site/index.html --full --widths 390,820
      check jjan-brand-book/site/index.html --full --widths 1110,1440
      TOOL=$INTERFACE check jjan-brand-book/site/index.html
      TOOL=$STANDARD check jjan-brand-book/site/index.html ;;
    purl)
      check purl/site/index.html --full --widths 390,820
      check purl/site/index.html --full --widths 1110,1440
      TOOL=$INTERFACE check purl/site/index.html
      TOOL=$STANDARD check purl/site/index.html ;;
    ibid)
      check ibid/site/index.html --full --widths 390,820
      check ibid/site/index.html --full --widths 1110,1440
      dark="document.documentElement.dataset.theme='dark'"; pick() { echo "document.querySelector('[name=field][value=$1]').click()"; }
      check ibid/site/index.html --full --widths 390,1440 --heights 900 --setup "$dark;$(pick body) ;; $dark;$(pick land)"
      check ibid/site/index.html --full --widths 390,1440 --heights 900 --setup "$dark;$(pick sky) ;; $(pick body) ;; $(pick land)"
      TOOL=$INTERFACE check ibid/site/index.html
      TOOL=$STANDARD check ibid/site/index.html ;;
    lump)
      check lump/site/index.html --full --widths 390,820
      check lump/site/index.html --full --widths 1110,1440
      clay() { echo "document.querySelectorAll('.r-clay input')[$1].click()"; }
      check lump/site/index.html --full --widths 390,1440 --heights 900 --setup "$(clay 1) ;; $(clay 2)"
      check lump/site/index.html --full --widths 390,1440 --heights 900 --setup "$(clay 3) ;; $(clay 4)"
      TOOL=$INTERFACE check lump/site/index.html
      TOOL=$STANDARD check lump/site/index.html
      TOOL=$KIN check lump/site/index.html --name "Lump" ;;
    slow-bus)
      check slow-bus/site/index.html --full --widths 390,820
      check slow-bus/site/index.html --full --widths 1110,1440
      stop() { echo "__bus.goTo('$1')"; }
      check slow-bus/site/index.html --motion --widths 390 --heights 844 --setup "$(stop dawdle) ;; $(stop lanes) ;; $(stop pass) ;; $(stop sands) ;; $(stop nod)"
      check slow-bus/site/index.html --motion --widths 1440 --heights 700 --setup "$(stop dawdle) ;; $(stop lanes) ;; $(stop pass) ;; $(stop sands) ;; $(stop nod)"
      TOOL=$INTERFACE check slow-bus/site/index.html
      TOOL=$STANDARD check slow-bus/site/index.html
      TOOL=$KIN check slow-bus/site/index.html --name "The slow bus" ;;
    menhir)
      check menhir/site/index.html --full --widths 390,820
      check menhir/site/index.html --full --widths 1110,1440
      suit() { echo "document.querySelector('[data-take=\"$1\"]').click()"; }
      tab() { echo "document.getElementById('tb-$1').click()"; }
      check menhir/site/index.html --full --widths 390 --heights 900 --setup "$(suit 2); $(tab part) ;; $(suit 3); $(tab paint) ;; $(tab mark)"
      check menhir/site/index.html --full --widths 1440 --heights 900 --setup "$(suit 2); $(tab part) ;; $(suit 3); $(tab paint) ;; $(tab mark)"
      check menhir/site/index.html --motion --widths 390,1440 --heights 900
      TOOL=$INTERFACE check menhir/site/index.html
      TOOL=$STANDARD check menhir/site/index.html
      TOOL=$KIN check menhir/site/index.html --name "Menhir" ;;
    exposure)
      check exposure/site/index.html --full --widths 390,820
      check exposure/site/index.html --full --widths 1110,1440
      faces() { echo "const s=document.getElementById('face');s.value='$1';s.dispatchEvent(new Event('change'))"; }
      check exposure/site/index.html --full --widths 390,1440 --heights 900 --setup "$(faces east)" # a middling print
      check exposure/site/index.html --full --widths 390,1440 --heights 900 --setup "$(faces north)" # a pale one
      TOOL=$INTERFACE check exposure/site/index.html
      TOOL=$STANDARD check exposure/site/index.html
      TOOL=$KIN check exposure/site/index.html --name "Exposure"
      node examples/exposure/make/check-sums.mjs || failed=1 ;;
    *) echo "Unknown example: $name"; exit 2 ;;
  esac
  finish
done
exit "$failed"
