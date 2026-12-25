#!/usr/bin/env bash
# Makes a film that follows the scroll without stutter: every frame is a key frame, so any moment is one decode away.
# Usage: make_scrub.sh <film | folder of numbered pictures> <out.mp4> [width=1600] [fps=24] [quality=27]
# Also writes <out>-small.mp4 for phones and <out>.jpg, its first frame. Keep the whole film under about 6 MB: shorten it, or raise quality's number.
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2,4p "$0"; exit 2; }
in=$1 out=${2%.mp4} w=${3:-1600} fps=${4:-24} q=${5:-27}
if [ -d "$in" ]; then ext=$(ls "$in" | head -1); ext=${ext##*.}; src=(-framerate "$fps" -pattern_type glob -i "$in/*.$ext"); else src=(-i "$in"); fi
enc() { ffmpeg -v error -y "${src[@]}" -an -vf "fps=$fps,scale=$1:-2:flags=lanczos" -c:v libx264 -preset slow -crf "$2" -g 1 -bf 0 -pix_fmt yuv420p -movflags +faststart "$3"; }
enc "$w" "$q" "$out.mp4"; enc $((w / 2)) "$q" "$out-small.mp4"
ffmpeg -v error -y -i "$out.mp4" -frames:v 1 -q:v 3 "$out.jpg"
ls -l "$out.mp4" "$out-small.mp4" "$out.jpg" | awk '{printf "%s %.2f MB\n", $9, $5/1048576}'
