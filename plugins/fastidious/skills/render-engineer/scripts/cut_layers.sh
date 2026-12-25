#!/usr/bin/env bash
# Cuts one layer out of a photograph for a depth() scene, from a black and white matte of the same framing.
# Usage: cut_layers.sh <photo> <matte | none> <out.webp> [width=3840] [shore=0]
# matte: white is kept. none: just resize and compress (the back plate). shore: horizon as a per cent from the top. Below it the layer
# keeps a soft skirt of its own water, so a headland sits in the sea. Also writes <out>-small.webp at half the width, for phones.
set -euo pipefail
[ $# -ge 3 ] || { sed -n 2,5p "$0"; exit 2; }
photo=$1 matte=$2 out=${3%.webp} w=${4:-3840} shore=${5:-0}
im=$(command -v magick || command -v convert) || { echo "needs ImageMagick"; exit 2; }
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
"$im" "$photo" -resize "${w}x" "$t/p.png"; h=$("$im" "$t/p.png" -format %h info:)
if [ "$matte" != none ]; then
  # one pixel in, softened by less than one: no rim of old sky round the edge
  "$im" "$matte" -resize "${w}x$h!" -colorspace Gray -level 35%,75% -morphology Erode Disk:1 -blur 0x0.8 "$t/m.png"
  if [ "$shore" != 0 ]; then
    line=$((h * (shore + 2) / 100)); drop=$((w / 113))
    "$im" "$t/m.png" -roll "+0+$drop" -morphology Dilate "Disk:$((w / 274))" -blur "0x$((w / 240))" -fill black -draw "rectangle 0,0 $w,$line" "$t/m.png" -compose Lighten -composite "$t/m2.png"; mv "$t/m2.png" "$t/m.png"
  fi
  "$im" "$t/p.png" "$t/m.png" -alpha off -compose CopyOpacity -composite "$t/c.png"; mv "$t/c.png" "$t/p.png"
fi
pack() { ffmpeg -v error -y -i "$t/p.png" -vf "scale=$1:-2:flags=lanczos" -c:v libwebp -quality "$2" -compression_level 5 "$3"; }
pack "$w" 82 "$out.webp" & a=$!; pack $((w / 2)) 78 "$out-small.webp" & b=$!; wait $a; wait $b
ls -l "$out.webp" "$out-small.webp" | awk '{printf "%s %.2f MB\n", $9, $5/1048576}'
