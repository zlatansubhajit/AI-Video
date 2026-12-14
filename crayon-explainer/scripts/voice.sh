#!/bin/bash
# Record the chapters with the local VoiceStudio, time every word, and compare the recording with the script.
#   bash crayon-explainer/scripts/voice.sh <base> [chapter numbers]        VS=<VoiceStudio repo> when it is not next to this one
# The server crashes now and then: finished clips are kept in .tts_cache/voicestudio and it is started again.
B=$1; shift; HERE=$(dirname "$0"); VS=${VS:-../VoiceStudio}
R() { node --input-type=module -e "import { chapter, chapters, settings } from './$HERE/lib.mjs'; const c = settings('$B'); const n = process.argv.slice(1); console.log((n.length ? n : chapters(c)).map((x) => chapter(c, x)).join(' '))" "$@"; }
SLUGS=$(R "$@") || exit 1
[ -f "$VS/bin/run" ] || { echo "no VoiceStudio at $VS: set VS=<its folder>"; exit 1; }
trap 'sh "$VS/bin/run" down >/dev/null 2>&1' EXIT
curl -sf -m 5 http://localhost:3900/health >/dev/null || { echo "starting VoiceStudio"; sh "$VS/bin/run" up -d --wait >/dev/null 2>&1; }
export VOICESTUDIO_API_KEY=$(sed -n 's/^OMNIVOICE_API_KEY=//p' "$VS/deploy/.env")
for s in $SLUGS; do
  for try in 1 2 3 4 5 6 7 8; do
    curl -sf -m 5 http://localhost:3900/health >/dev/null || sh "$VS/bin/run" up -d --wait >/dev/null 2>&1
    out=$(docker compose run --rm -e VOICESTUDIO_API_KEY tts python scripts/v3/synth_voice.py --slug "$s" --engine voicestudio 2>&1)
    if echo "$out" | grep -q "^wrote"; then echo "$out" | grep -E "^wrote|WARN"; break; fi
    echo "$s try $try: $(echo "$out" | tail -1 | cut -c1-160)"
    [ $try = 8 ] && exit 1
  done
done
sh "$VS/bin/run" down >/dev/null 2>&1   # it holds the graphics card
docker compose run --rm tts sh -c 'for s in "$@"; do python scripts/v3/align_words.py --slug $s 2>&1 | grep -E "^wrote|WARN|ERROR"; done; python crayon-explainer/scripts/heard.py "$@"' x $SLUGS 2>&1 | grep -v Container
