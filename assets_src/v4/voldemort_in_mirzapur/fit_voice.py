"""The user's one-file recording -> <slug>_voice.wav + <slug>_align.json: cut into the nine speaker blocks, each block
word-timed by whisper with its own script line as the prompt (so the Roman-script Hindi is recognised) and levelled,
pauses capped, then sped up evenly by TEMPO (pitch kept). Run align_words.py and build_timeline.py after it.
Run: docker compose run --rm tts python assets_src/v4/voldemort_in_mirzapur/fit_voice.py"""
import os
import re
import sys

import numpy as np

sys.path.insert(0, "scripts/v3")
import synth_voice as sv  # noqa: E402
from align_words import fill_gaps, key  # noqa: E402
from common import audio_path, episode_dir, read_json, tokenize, write_json  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402
from scipy.signal import resample_poly  # noqa: E402
from voice_lib import SR, atempo, decode, envelope, mono_lufs, silences, speech_bounds, write_wav16  # noqa: E402
import difflib  # noqa: E402

SLUG, TEMPO = "voldemort_in_mirzapur", 1.15   # 1.325 (48.8 s) was too fast for the user
CUTS = [13.4, 15.25, 23.26, 27.54, 41.8, 45.07, 50.75, 54.6]   # roughly where the speaker changes, s; snapped to the quietest spot
OFF = {"Avada": -15.0, "Gryffindor": -15.5}                    # the two shouts sit a little above the rest (LUFS)

x = decode(os.path.join(os.path.dirname(__file__), "voice_user", "hogwarts.mp3"))
env = envelope(x)
cuts = [0.0] + [(round((c - 0.3) * 100) + int(np.argmin(np.convolve(env, np.ones(5), "same")[round((c - 0.3) * 100):round((c + 0.3) * 100)]))) / 100 for c in CUTS] + [len(x) / SR]
narration = read_json(f"{episode_dir(SLUG)}/script.json")["narration"]
blocks = [b.strip() for b in re.split(r'("[^"]+")', " ".join(narration.split())) if b.strip()]
assert len(blocks) == len(cuts) - 1, (len(blocks), cuts)
quiet = silences(x, 0.10)
model = WhisperModel("small.en", device="cpu", compute_type="int8")
def decode_16k(seg):
    return resample_poly(seg, 1, SR // 16000).astype(np.float32)


y, chars = np.array(x, float), []
for text, a, b in zip(blocks, cuts, cuts[1:]):
    i, j = int(a * SR), int(b * SR)
    seg, toks = x[i:j], tokenize(text)
    heard = [(key(w.word), a + w.start, a + w.end) for s in model.transcribe(decode_16k(seg), word_timestamps=True, language="en", initial_prompt=text, condition_on_previous_text=False)[0]
             for w in s.words or []]
    times = [None] * len(toks)
    for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(a=[key(t) for t in toks], b=[h[0] for h in heard], autojunk=False).get_opcodes():
        if tag == "equal" or (tag == "replace" and a1 - a0 == b1 - b0):
            times[a0:a1] = [h[1:] for h in heard[b0:b1]]
    s0, s1 = speech_bounds(seg)
    hit = sum(t is not None for t in times)
    for k, t in enumerate(times):                              # whisper starts words inside the pause before them
        if t:
            s, e = t
            for qa, qb in quiet:
                s = qb if qa <= s < qb else s
                e = qa if qa < e <= qb else e
                s = qb if s < qa and qb < e - 0.05 else s      # a sound before the word (the tea sip) is not the word
            times[k] = (s, max(e, s + 0.05))
    lufs = mono_lufs(seg)
    goal = next((v for k, v in OFF.items() if k in text), -16.5)
    y[i:j] *= 10 ** (np.clip(goal - lufs, -9, 14) / 20)
    print(f"{a:6.2f}-{b:6.2f} matched {hit}/{len(toks)} {lufs:6.1f} LUFS  {' '.join(h[0] for h in heard) if hit < len(toks) else text[:40]}")
    for t, (s, e) in zip(toks, fill_gaps(toks, times, a + s0, a + s1)):
        d = (e - s) / len(t)
        chars += [[c, s + n * d, s + (n + 1) * d] for n, c in enumerate(t)] + [[" ", e, e]]

a, b = speech_bounds(y)
a, b = max(0.0, a - 0.1), b + 0.1
y, chars = y[int(a * SR):int(b * SR)], [[c, s - a, e - a] for c, s, e in chars]
sv.PAUSE_MAX, sv.PAUSE_TO = 0.22, 0.20
y, chars, n = sv.shorten_pauses(y, chars)
before = len(y)
y = atempo(y, TEMPO)
k = len(y) / before
y = y * 10 ** ((sv.TARGET_LUFS - mono_lufs(y)) / 20)
knee = sv.PEAK * 0.7
over = np.abs(y) > knee
y[over] = np.sign(y[over]) * (knee + (sv.PEAK - knee) * np.tanh((np.abs(y[over]) - knee) / (sv.PEAK - knee)))
write_wav16(audio_path(SLUG, "voice.wav"), y)
write_json(audio_path(SLUG, "align.json"), {"engine": "user", "voice": "hogwarts.mp3", "characters": [[c, s * k, e * k] for c, s, e in chars]})
print(f"{len(y) / SR:.2f} s, {n} pauses capped ({before / SR:.1f} s before the tempo), x{TEMPO}, {mono_lufs(y):.1f} LUFS, peak {np.abs(y).max():.2f}, "
      f"{over.mean() * 100:.2f} % soft-limited, {sv.pace(y, len(tokenize(narration))):.2f} words/s")
