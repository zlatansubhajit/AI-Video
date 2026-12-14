#!/bin/bash
# Type check, bundle, and one still per shot (85 % into it) on a contact sheet: bash crayon-explainer/scripts/stills.sh <base> [chapter numbers]
# Sheets: out/stills/<chapter>.jpg. Look at every one before a render.
B=$1; shift; HERE=$(dirname "$0"); N=${*:-$(node --input-type=module -e "import { chapters, settings } from './$HERE/lib.mjs'; console.log(chapters(settings('$B')).join(' '))")}
P=$(node -p "JSON.parse(require('fs').readFileSync('src/episodes/$B/explainer.json')).prefix") || exit 1
docker compose run --rm remotion bash -c '
  P=$1; shift; mkdir -p out/stills
  npx tsc --noEmit | grep "error TS" && exit 1
  npx remotion bundle src/index.ts --out-dir=./build/site --log=error || exit 1
  for n in "$@"; do s=${P}_ch$(printf %02d $n); d=scratch/stills/$s; rm -rf $d
    f=$(node -p "JSON.parse(require(\"fs\").readFileSync(\"public/audio/${s}_timeline.json\")).shots.map((s) => Math.round(s.start + (s.end - s.start) * 0.85)).join(\",\")")
    echo "$s: $(node scripts/v3/qa_stills.mjs $(echo $s | tr _ -)Draft $d $f 2>&1 | grep -E "FAIL|rror|SUMMARY")"
    ffmpeg -v error -y -pattern_type glob -i "$d/*.png" -vf "scale=480:-1,tile=5x$(( ($(ls $d/*.png | wc -l) + 4) / 5 ))" -frames:v 1 out/stills/$s.jpg
  done' x "$P" $N 2>&1 | grep -v "Container\|npm notice"
exit ${PIPESTATUS[0]}
