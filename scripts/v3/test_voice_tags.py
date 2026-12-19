"""Self-check of the quote delivery tags: python3 scripts/v3/test_voice_tags.py (no engine, no network)."""
from common import tokenize
from synth_voice import chunks_of
from tts_engines import delivery, is_quote

line = 'His advisors drop. [voice:advisor style:shouting] "Are you insane?" And he keeps playing.'
assert tokenize(line) == ["His", "advisors", "drop.", '"Are', "you", "insane?\"", "And", "he", "keeps", "playing."], tokenize(line)
chunks = chunks_of(line)
assert chunks == ["His advisors drop.", '[voice:advisor style:shouting] "Are you insane?"', "And he keeps playing."], chunks
assert is_quote(chunks[1]) and not is_quote(chunks[0])
assert delivery(chunks[1]) == ('"Are you insane?"', "advisor", "shouting"), delivery(chunks[1])
assert delivery('"Retreat!"') == ('"Retreat!"', None, None)

# an ElevenLabs clip is bought once: the second say() of the same line reads the kept answer
import base64, io, json, tempfile, types, wave  # noqa: E401, E402
import numpy as np  # noqa: E402
import tts_engines as te  # noqa: E402
buf = io.BytesIO()
with wave.open(buf, "wb") as w:
    w.setparams((1, 2, 48000, 0, "NONE", ""))
    w.writeframes((8000 * np.sin(np.arange(24000) / 20)).astype(np.int16).tobytes())
answer = json.dumps({"audio_base64": base64.b64encode(buf.getvalue()).decode(),
                     "alignment": {"characters": ["h"], "character_start_times_seconds": [0], "character_end_times_seconds": [0.4]}}).encode()
posts = []
eng = object.__new__(te.ElevenLabs)
eng.requests = types.SimpleNamespace(post=lambda *a, **k: posts.append(k["json"]["text"]) or types.SimpleNamespace(status_code=200, content=answer))
eng.key, eng.voice, eng.voices, eng.model, eng.quote_model, eng.speed = "k", "v", {}, "m", None, 1.0
with tempfile.TemporaryDirectory() as te.ROOT:
    (x1, c1), (x2, c2) = eng.say("hello"), eng.say("hello")
    eng.say("other")
assert posts == ["hello", "other"] and c1 == c2 == [["h", 0, 0.4]] and np.array_equal(x1, x2), posts
print("voice tags OK, clip cache OK")
