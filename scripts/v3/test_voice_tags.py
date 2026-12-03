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
print("voice tags OK")
