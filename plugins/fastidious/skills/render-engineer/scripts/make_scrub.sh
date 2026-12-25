#!/usr/bin/env bash
# Makes a film that follows the scroll without stutter: every frame is a key frame, so any moment is one decode away.
# Usage: make_scrub.sh <film | folder of numbered pictures> <out.mp4> [width=1920] [fps=24] [quality=30] [subject=50]
# Also writes <out>-small.mp4, an upright crop for phones that keeps the full height, so it stays sharp there, and a first frame of each (.jpg).
# subject: how far across the picture, in per cent, the thing phones must keep stands. Aim for under 8 MB, and 4 MB on phones.
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2,5p "$0"; exit 2; }
in=$1 out=${2%.mp4} w=${3:-1920} fps=${4:-24} q=${5:-30} mid=${6:-50}
if [ -d "$in" ]; then ext=$(ls "$in" | head -1); ext=${ext##*.}; src=(-framerate "$fps" -pattern_type glob -i "$in/*.$ext"); else src=(-i "$in"); fi
enc() { ffmpeg -v error -y "${src[@]}" -an -vf "fps=$fps,scale=$w:-2:flags=lanczos$1" -c:v libx264 -preset slow -crf "$2" -g 1 -bf 0 -pix_fmt yuv420p -movflags +faststart "$3"; }
enc "" "$q" "$out.mp4" & a=$!
enc ",crop=min(iw\,trunc(ih/3)*2):ih:(iw-ow)*$mid/100:0" "$q" "$out-small.mp4" & b=$!
wait $a; wait $b
for f in "$out" "$out-small"; do ffmpeg -v error -y -i "$f.mp4" -frames:v 1 -q:v 3 "$f.jpg"; done
ls -l "$out.mp4" "$out-small.mp4" "$out.jpg" "$out-small.jpg" | awk '{printf "%s %.2f MB\n", $9, $5/1048576}'
