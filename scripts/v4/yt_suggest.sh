#!/bin/bash
# What people type into YouTube search: prints its autocomplete phrases for each seed keyword.
# Usage: COUNTRY=IN bash scripts/v4/yt_suggest.sh "doctor doom funny" "panchayat meme" ...
for q in "$@"; do
  r=$(curl -sf -m 15 -G --data-urlencode "q=$q" "https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&gl=${COUNTRY:-IN}&oe=utf-8") || r="REQUEST FAILED"
  printf '[%s] %s\n' "$q" "$(sed 's/^\["[^"]*",\[//; s/\].*//' <<<"$r")"
  sleep 0.4
done
