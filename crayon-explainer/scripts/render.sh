#!/bin/bash
# Every chapter on the GPU at 1920x1080, then one file: bash crayon-explainer/scripts/render.sh <base> [chapter numbers]
# With numbers it renders only those and does not join. A finished chapter is kept while its length still fits, so run it
# again after a crash; after a change delete out/<base>/ch0N.mp4. Bundle first (stills.sh). Result: out/<base>_final.mp4
set -e
B=$1; shift; HERE=$(dirname "$0"); ALL=$(node --input-type=module -e "import { chapters, settings } from './$HERE/lib.mjs'; console.log(chapters(settings('$B')).join(' '))"); N=${*:-$ALL}
P=$(node -p "JSON.parse(require('fs').readFileSync('src/episodes/$B/explainer.json')).prefix")
mkdir -p "out/$B" scratch
want() { node -p "JSON.parse(require('fs').readFileSync('public/audio/${P}_ch$(printf %02d $1)_timeline.json')).total_frames"; }
got() { ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "out/$B/ch$(printf %02d $1).mp4" 2>/dev/null || true; }
for n in $N; do k=$(printf %02d $n); w=$(want $n)
  for try in 1 2 3; do [ "$(got $n)" = "$w" ] && break
    docker compose --profile gpu run --rm remotion-gpu npx remotion render ./build/site "$(echo ${P}_ch$k | tr _ -)" "out/$B/ch$k.mp4" --gl=angle-egl --concurrency=2 --crf=14 --log=error > "scratch/render_${B}_$k.log" 2>&1 || true
  done
  echo "ch$k $(got $n)/$w frames $(date +%H:%M)"; [ "$(got $n)" = "$w" ] || { tail -5 "scratch/render_${B}_$k.log"; exit 1; }
done
[ -n "$*" ] && exit 0
# GPU files are bt601 without a label: converted and labelled bt709 here, once, for all chapters. Sound is cut to each chapter's frames.
I=(); F=""; C=""; i=0
for n in $ALL; do d=$(node -p "$(want $n)/30"); I+=(-i "out/$B/ch$(printf %02d $n).mp4"); F="$F[$i:a]atrim=0:$d,asetpts=PTS-STARTPTS,apad=whole_dur=$d[a$i];"; C="$C[$i:v][a$i]"; i=$((i+1)); done
ffmpeg -v error -y "${I[@]}" -filter_complex "$F${C}concat=n=$i:v=1:a=1[v][a];[v]scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv[o]" -map "[o]" -map "[a]" -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 256k -movflags +faststart "out/${B}_final.mp4"
node "$HERE/check_final.mjs" "$B"
