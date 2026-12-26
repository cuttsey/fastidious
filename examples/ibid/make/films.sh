#!/bin/sh
# Prepares the films for scrubbing: a key frame every six frames, so any moment can be shown at once, and a still of the last frame.
# sh films.sh <folder of raw films> ../site/media
for n in sea body land sky; do f=$(ls "$1/$n"-*.mp4 2>/dev/null | tail -1); [ -n "$f" ] || { echo "waiting for $n"; continue; }
  q=26; [ $n = land ] && q=30   # leaves and grass take four times the room
  ffmpeg -v error -y -i "$f" -an -vf "scale=1920:-2:flags=lanczos" -c:v libx264 -preset medium -crf $q -g 6 -bf 0 -pix_fmt yuv420p -movflags +faststart "$2/$n.mp4" &
  ffmpeg -v error -y -sseof -0.2 -i "$f" -vf "scale=2560:-2" -update 1 -q:v 2 "$1/$n-end.png" && python3 -c "from PIL import Image;import sys;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=84,method=6)" "$1/$n-end.png" "$2/$n-b.webp"
done; wait
