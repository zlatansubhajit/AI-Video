"""Shared helpers for the faceless-video-v4 scripts: paths, narration tokens,
word anchors and the asset library definitions. No third-party imports here."""
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FPS = 30
PACE_WPS = 3.7  # SCRIPT_FORMULA.md (Ricks Clips calibration)
SKILL_DIR = os.path.join(ROOT, "faceless-video-v4")
PROMPTS = os.path.join(SKILL_DIR, "prompts")
ENGINE = os.path.join(ROOT, "src", "engine", "v3")


def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, "/")


def die(msg):
    print("ERROR: " + msg, file=sys.stderr)
    sys.exit(1)


def read_json(path, default=None):
    if not os.path.exists(path):
        if default is not None:
            return default
        die(f"missing file {rel(path)}")
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
        f.write("\n")


def read_text(path):
    with open(path, encoding="utf-8") as f:
        return f.read().replace("\r\n", "\n")


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def library():
    return read_json(os.path.join(PROMPTS, "library.json"))


def config():
    return read_json(os.path.join(SKILL_DIR, "config.json"), default={})


def check_slug(slug):
    if not re.fullmatch(r"[a-z0-9]+(?:_[a-z0-9]+)*", slug or ""):
        die(f"slug must be lowercase words joined by underscores, got {slug!r}")
    return slug


def episode_dir(slug):
    return os.path.join(ROOT, "src", "episodes", check_slug(slug))


def audio_path(slug, suffix):
    return os.path.join(ROOT, "public", "audio", f"{check_slug(slug)}_{suffix}")


# ---------------------------------------------------------------- narration tokens
_SPLIT = re.compile(r"(?<=[—–])|\s+")


# a delivery tag before a quote: [voice:advisor style:shouting] "Are you insane?" (AUDIO_VOICE.md). It is never
# spoken and never counts as a word
VOICE_TAG = re.compile(r"\[(?:voice|style):[^\]]*\]\s*")


def tokenize(text):
    """Narration -> display tokens. Punctuation stays attached to its word; a
    token with no letter or digit (a lone dash) is glued to the previous one."""
    out = []
    for raw in _SPLIT.split(VOICE_TAG.sub("", text).strip()):
        if not raw:
            continue
        if re.search(r"[A-Za-z0-9À-ɏ]", raw):
            out.append(raw)
        elif out:
            out[-1] += " " + raw
    return out


def norm_word(token):
    return re.sub(r"[^a-z0-9à-ɏ]", "", token.lower().replace("’", "'"))


def sentences(text):
    parts = re.split(r"(?:(?<=[.!?])|(?<=[.!?][\"'”’)]))\s+", text.strip())
    return [p.strip() for p in parts if p.strip()]


# ---------------------------------------------------------------- anchors
# "w13" onset of word 13, "w13-2" / "w13+6" offsets, "+10" from the shot start,
# "end-4" from the shot end, a bare integer = absolute episode frame.
ANCHOR_RE = re.compile(r"^(?:w(\d+)([+-]\d+)?|\+(\d+)|end([+-]\d+)?|(\d+))$")


def parse_anchor(a):
    m = ANCHOR_RE.match(str(a).strip())
    if not m:
        raise ValueError(f"bad anchor {a!r} (use w13, w13-2, +10, end-4)")
    w, wo, plus, endo, abs_ = m.groups()
    if w is not None:
        return ("word", int(w), int(wo or 0))
    if plus is not None:
        return ("shot", 0, int(plus))
    if abs_ is not None:
        return ("abs", 0, int(abs_))
    return ("end", 0, int(endo or 0))


def word_frames(words):
    """words JSON -> {script index: onset frame}"""
    return {int(w.get("idx", i)): int(math.floor(float(w["start_s"]) * FPS + 0.5)) for i, w in enumerate(words)}


def resolve_anchor(a, onsets, shot_start=0, shot_end=0):
    kind, idx, off = parse_anchor(a)
    if kind == "word":
        if idx not in onsets:
            raise ValueError(f"anchor {a}: word {idx} is not in the words file")
        return onsets[idx] + off
    if kind == "shot":
        return shot_start + off
    if kind == "end":
        return shot_end + off
    return off
