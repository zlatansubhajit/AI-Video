#!/usr/bin/env python3
"""Check the narration of a STORY.md against the script formula (plan B2 phase 1).

  python3 scripts/v3/story_lint.py src/episodes/<slug>/STORY.md

Reads the '## Narration' section. FAIL lines (exit code 1) must be fixed; WARN lines are judgement calls.
"""
import argparse
import collections
import re
import sys

from common import PACE_WPS, die, norm_word, read_text, sentences, tokenize
from script_build import story_narration

WORDS = (180, 300)  # SCRIPT_FORMULA.md: 200-280 words (55-75 s at ~3.7 words/s); fail only well outside
HOOK = (9, 14)
DATE = r"\b(1[0-9]{3}|20[0-9]{2})\b|\b(january|february|march|april|june|july|august|september|october|november|december)\b|\bin the (year|century)\b"
OUTRO = r"\b(subscribe|follow for|like and|comment below|part (two|2)|guess the movie|link in|stay tuned)\b"
NOT_NAMES = {"You", "The", "And", "But", "His", "Her", "Then", "So", "Now", "One", "Two", "Three"}
# a sentence about what someone thinks or fears: a run of these is the abstract middle the camera cannot show
ABSTRACT = r"\b(think|thinks|thought|fear|fears|afraid|believe|believes|suspect|suspects|suspicion|wonder|wonders|mind|brain|imagine|imagines|knows|knew|assume|assumes|doubt|guess|psycholog\w*|must be|real|ambush|trap|gambles?|reputation|logic|reason)\b"
STOP = set("""that this with from have they them then than were been will would could should there their what when where which while about into over after before again just only also very more most some such like back down even much many each both other your you and the for but not are was had has his her him she its our out too one two all any can did does how why who now off""".split())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("story")
    args = ap.parse_args()

    text = re.sub(r"<!--.*?-->", "", read_text(args.story), flags=re.S)
    narration = story_narration(args.story)
    if not narration:
        die(f"{args.story} has no '## Narration' section with text")
    words = tokenize(narration)
    paragraphs = [p for p in re.split(r"\n\s*\n", narration) if p.strip()]
    sents = [s for p in paragraphs for s in sentences(" ".join(p.split()))]
    lengths = [len(tokenize(s)) for s in sents]
    fails, warns = [], []

    n = len(words)
    seconds = n / PACE_WPS
    if not WORDS[0] <= n <= WORDS[1]:
        fails.append(f"{n} words: keep it between {WORDS[0]} and {WORDS[1]} (aim for 200-280, 55-75 s)")
    if lengths and not HOOK[0] <= lengths[0] <= HOOK[1]:
        warns.append(f"the hook sentence has {lengths[0]} words: aim for {HOOK[0]}-{HOOK[1]}, the strongest act with the reason hidden")
    if re.search(DATE, narration, re.I):
        warns.append("a date or year: tell it the way a kid tells a friend, no dates")
    # capitalised words that do not open a sentence (shortcut: misses names that open one)
    names = {w for s in sents for w in re.findall(r"\b[A-Z][a-z]{2,}\b", re.sub(r"[\"“][^\"”]*[\"”]", "", s).lstrip(" ,")[1:])} - NOT_NAMES
    if len(names) > 1:
        warns.append(f"{len(names)} names ({', '.join(sorted(names)[:4])}): use 0-1, call the rest by role (the genius, the stranger)")
    if re.search(OUTRO, narration, re.I):
        fails.append("an outro or call to action in the narration: end on the reveal (the video loops)")
    quotes = re.findall(r"[\"“]([^\"”]+)[\"”]", narration)
    if len(quotes) > 1:
        warns.append(f"{len(quotes)} quoted lines: give the mocker one line of 4-12 words and paraphrase the rest")
    for q in quotes:
        if len(tokenize(q)) > 12:
            warns.append(f"a quote of {len(tokenize(q))} words (max 12, our own words, never the film's line): {q[:50]}...")
    short = sum(1 for k in lengths if k <= 4)
    if lengths and short / len(lengths) > 0.25:
        warns.append(f"{short} of {len(lengths)} sentences are 4 words or fewer: join them with commas so the voice does not stop-start")
    run, run_words = [], 0
    for s, k in list(zip(sents, lengths)) + [("", 0)]:
        if s and re.search(ABSTRACT, s, re.I):
            run.append(s)
            run_words += k
            continue
        if run_words > 20:
            warns.append(f"{run_words} words of invisible psychology in a row (keep under about 20, then a gag or a picture): {run[0][:60]}...")
        run, run_words = [], 0
    long = [s for s, k in zip(sents, lengths) if k > 18]
    for s in long:
        warns.append(f"long sentence ({len(tokenize(s))} words): {s[:70]}...")
    mean = sum(lengths) / max(1, len(lengths))
    if mean > 15:
        warns.append(f"mean sentence length {mean:.1f} words: aim for 8-16")
    pivot = re.search(r"\byou see\b", narration, re.I)
    if not pivot and not re.search(r"^Pivot:\s*omitted", text, re.M | re.I):
        warns.append('no "You see," pivot (add it, or write "Pivot: omitted" with a reason in STORY.md)')
    if pivot:
        at = len(tokenize(narration[: pivot.start()])) / max(1, n)
        if not 0.6 <= at <= 0.85:
            warns.append(f'"You see" at {at:.0%} of the words: place it at 60-85 %, then an everyday analogy')
    if lengths and lengths[-1] > 10:
        warns.append(f"the last sentence has {lengths[-1]} words: end on a short ironic line")

    if sents:  # the hook must not give away the twist the last line pays off
        content = lambda t: {norm_word(w) for w in tokenize(t) if len(norm_word(w)) >= 4} - STOP  # noqa: E731
        shared = sorted(content(sents[0]) & content(sents[-1]))
        if shared:
            warns.append(f"the hook and the last line share {', '.join(shared)}: the hook may spoil the twist (show the act, hold back the mechanism)")

    keys = [norm_word(w) for w in words]
    tags = collections.Counter(tuple(keys[i:i + 3]) for i in range(len(keys) - 2))
    repeated = [" ".join(t) for t, c in tags.most_common() if c >= 2]
    if not repeated:
        warns.append("no repeated tag line (a 3+ word phrase heard again on each escalation)")
    stiff = re.findall(r"\b(it is|do not|did not|does not|cannot|could not|would not|that is|there is|he is|she is|they are)\b", narration, re.I)
    if len(stiff) >= 3:
        warns.append(f"{len(stiff)} uncontracted phrases ({', '.join(sorted(set(s.lower() for s in stiff))[:4])}): use contractions")
    numbers = [w for w in words if re.search(r"\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million)\b", w, re.I)]

    print(f"words {n} | about {seconds:.0f} s at {PACE_WPS} words/s | {len(paragraphs)} paragraph(s), "
          f"{len(sents)} sentences, mean {mean:.1f} words")
    print(f"hook ({lengths[0] if lengths else 0} words): {sents[0] if sents else ''}")
    print(f"pivot: {'yes' if pivot else 'no'} | repeated phrase: {repeated[0] if repeated else 'none'}")
    print(f"possible callouts (numbers): {' '.join(numbers) if numbers else 'none'}")
    for w in warns:
        print("WARN " + w)
    for f in fails:
        print("FAIL " + f)
    if not fails and not warns:
        print("OK")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
