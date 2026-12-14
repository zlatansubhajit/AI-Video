"""What a speech recogniser hears against the script, so garbled names show up without listening. Runs in the tts container."""
import difflib
import json
import re
import sys

from faster_whisper import WhisperModel

SAME = {("wasnt", "was not"), ("chatgpt", "chat gpt"), ("neighbours", "neighbors")}


def norm(t):
    return re.sub(r"[^a-z0-9 ]", "", re.sub(r"[-\s]+", " ", t.lower())).split()


model = WhisperModel("small.en", device="cpu", compute_type="int8")
for slug in sys.argv[1:]:
    text = re.sub(r"\[voice:\w+\]", "", json.load(open(f"src/episodes/{slug}/script.json", encoding="utf8"))["narration"])
    want = norm(text)
    got = norm(" ".join(s.text for s in model.transcribe(f"public/audio/{slug}_voice.wav")[0]))
    diff = [(" ".join(want[a:b]), " ".join(got[c:d])) for op, a, b, c, d in difflib.SequenceMatcher(None, want, got, False).get_opcodes() if op != "equal"]
    diff = [x for x in diff if x not in SAME and not re.search(r"\d", x[1])]  # it writes numbers as digits
    print(f"{slug}: script -> heard (listen to these):", "; ".join(f"{a or '-'} -> {b or '-'}" for a, b in diff) or "all as written")
