"""Self-check of story_lint's channel-log and AI-tell checks: python3 scripts/v3/test_story_lint.py (no network)."""
import os
import tempfile

from story_lint import ai_tells, log_rows, repeats

hits = [h for h, _ in ai_tells("He paid — and it's not about money, it's about pride. Let's dive in.")]
assert "—" in hits and any("dive" in h for h in hits) and any(h.lower().startswith("it's not") for h in hits), hits
assert ai_tells("He swaps the cups, and the genius laughs.") == []

log = """| Video | Hook | Pivot |
|---|---|---|
| a | He beat an army with a lute. | You see |
| b | He sold the tower twice. | You see |
| c | A teen glued a fake check. | omitted |
| d | He poisoned both cups. | You see |
| me | He did it again. | You see |
"""
with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False, encoding="utf-8") as f:
    f.write(log)
rows = log_rows(f.name, "me")
os.unlink(f.name)
assert [r["video"] for r in rows] == ["a", "b", "c", "d"], rows  # the story's own row is left out

out = repeats("He beat an empire with a flute.", "you see", rows)
assert any("3 of the last 4" in w for w in out), out  # pivot repeated
assert any("opens like a" in w for w in out), out  # same first three words as row a
assert any('start with "he"' in w for w in out), out  # 3 of 4 hooks start with "He"
assert repeats("Two cups sit on a rock.", "turns out", rows) == []
print("story lint OK")
