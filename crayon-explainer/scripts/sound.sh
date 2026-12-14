#!/bin/bash
# Timeline, sound plan and mix: bash crayon-explainer/scripts/sound.sh <base> [chapter numbers]
B=$1; shift; HERE=$(dirname "$0"); N=${*:-$(node --input-type=module -e "import { chapters, settings } from './$HERE/lib.mjs'; console.log(chapters(settings('$B')).join(' '))")}
P=$(node -p "JSON.parse(require('fs').readFileSync('src/episodes/$B/explainer.json')).prefix") || exit 1
docker compose run --rm remotion bash -c '
  set -e -o pipefail; P=$1; B=$2; shift 2
  for n in "$@"; do python3 scripts/v3/build_timeline.py --slug ${P}_ch$(printf %02d $n) --tail 0.8 | tail -1; done
  node crayon-explainer/scripts/cues.mjs $B "$@"
  for n in "$@"; do s=${P}_ch$(printf %02d $n); python3 scripts/v4/cue_mix.py --slug $s --cues public/audio/cues/ai_money_long --plan src/episodes/$s/cue_plan.json 2>&1 | tail -1; done' x "$P" "$B" $N 2>&1 | grep -v "Container\|npm notice"
exit ${PIPESTATUS[0]}
