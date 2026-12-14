#!/bin/bash
# The engine is shared with the vertical Shorts: they must render exactly as before. 17 stills, compared byte for byte.
#   bash crayon-explainer/scripts/check_shorts.sh before     before touching src/engine (replaces the old stills)
#   bash crayon-explainer/scripts/check_shorts.sh after      afterwards; every difference is listed
O=$1; case "$O" in before|after) ;; *) echo "say before or after"; exit 1;; esac
[ "$O" = before ] || [ -d scratch/pixcheck/before ] || { echo "no stills from before: check out the old commit and run it with before"; exit 1; }
docker compose run --rm remotion bash -c '
  O=scratch/pixcheck/$1; rm -rf $O; mkdir -p $O
  npx remotion bundle src/index.ts --out-dir=./build/site --log=error || exit 1
  S() { node scripts/v3/qa_stills.mjs "$1" $O/$2 $3 >> $O/log.txt 2>&1; }
  S two-cups-both-poisoned final 20,170,430,750,1100,1310,1460,1700; S two-cups-both-poisonedDraft draft 170,1100
  S V3WorldTest world 0,5,9,14,20,26; S V3PoseTest pose 30
  n=$(find $O -name "*.png" | wc -l); echo "$n stills"; [ $n = 17 ]' x "$O" 2>&1 | grep -v "Container\|npm notice"
[ "${PIPESTATUS[0]}" = 0 ] || { echo "FAIL: stills are missing, see scratch/pixcheck/$O/log.txt"; exit 1; }
[ "$O" = before ] && exit 0
bad=0; for f in $(cd scratch/pixcheck/before && find . -name "*.png"); do cmp -s "scratch/pixcheck/before/$f" "scratch/pixcheck/after/$f" || { echo "DIFFERENT $f"; bad=1; }; done
[ $bad = 0 ] && echo "OK: the Shorts are unchanged" || exit 1
