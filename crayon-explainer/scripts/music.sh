#!/bin/bash
# Download the tracks of moods.json that are missing (Kevin MacLeod, incompetech.com, CC BY 4.0: credit every used track).
# Ask the user before the first download. Files are git-ignored.
D=public/audio/music/incompetech; mkdir -p $D
node -p "[...new Set(Object.values(JSON.parse(require('fs').readFileSync('$(dirname "$0")/moods.json'))).map((t) => t[0]))].join('\n')" | tr -d '\r' | while IFS= read -r t; do
  [ -s "$D/$t.mp3" ] && continue
  curl -sfL -o "$D/$t.mp3.part" "https://incompetech.com/music/royalty-free/mp3-royaltyfree/${t// /%20}.mp3" && mv "$D/$t.mp3.part" "$D/$t.mp3" && echo "$t" || echo "FAILED $t"
done; echo "$(ls $D/*.mp3 | wc -l) tracks in $D"
