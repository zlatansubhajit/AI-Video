#!/usr/bin/env python3
"""SCRIPT.md (the approved shot list) -> script.json, with validation (plan B2 phase 2, format B3).

  python3 scripts/v3/script_build.py --slug <slug>

Reads src/episodes/<slug>/SCRIPT.md (and STORY.md when present). Errors stop the build; warnings do not.
The format is documented in faceless-video-v4/templates/SCRIPT.md.
"""
import argparse
import json
import os
import re
import sys

from common import (ENGINE, PACE_WPS, ROOT, die, episode_dir, library, norm_word, parse_anchor, read_text, rel,
                    VOICE_TAG, tokenize, write_json)

LOCATIONS = ["tower_base", "hotel_salon", "harbour_ny", "farm", "porch", "macro_ground", "town_square", "macro_tabletop", "mars_surface", "hab_interior", "mission_control", "bank_lobby", "fbi_office", "mailroom", "plane_cabin", "cockpit", "bank_lobby_b", "cliff_top", "city_wall", "city_plain", "dark_alley", "village_street", "casino_booth", "casino_doors", "vault", "vault_replica",
"getaway_van", "desert", "phulera", "bedroom", "kitchen", "hallway", "haveli_courtyard"]
DIRECTION_FIELDS = {
    "acting": "each action verb -> whose hand does it on which prop, with wind-up and recoil; the face chain",
    "sightlines": "who looks at whom or what (facing, look, head.turn); 'lens' only for a deliberate wink",
    "depth": "foreground / characters with props / tall element in the top third; how the world reacts",
    "continuity": "each character's start -> end state (standing / seated / kneeling, what each hand holds, where "
                  "its props are), picking up from the previous setup's end; every object the line names is on "
                  "screen, even a negated one ('without drawing a sword' shows the sword, sheathed, set aside)",
}
SHOT_FIELDS = ["words", "narration", "look", "location", "imitates", "camera", "cast", "world", "motion", "vfx", "sfx", "callouts"]
MIN_FRAMES = 12

errors, warnings = [], []
action_props = {}


def err(where, msg):
    errors.append(f"{where}: {msg}")


def warn(where, msg):
    warnings.append(f"{where}: {msg}")


def engine_names():
    """names the engine understands, read from its sources so they cannot drift"""
    def src(*p):
        return read_text(os.path.join(ENGINE, *p))
    actions = re.findall(r'"(\w+)"', re.search(r"export type ActionName =(.*?);", src("cutout", "types.ts"), re.S).group(1))
    lights = re.findall(r'"(\w+)"', re.search(r"export type LightName3 =(.*?);", src("world", "lights.ts"), re.S).group(1))
    moves = re.findall(r'type: "([A-Z_]+)"', src("camera", "moves.ts"))
    exprs = list(json.loads(src("cutout", "expressions.json"))["expressions"])
    block = re.search(r"export const ACTION_PROPS[^=]*= \{(.*?)\};", src("episode", "resolve.ts"), re.S).group(1)
    action_props.update(re.findall(r'(\w+): "(prop_\w+)"', block))
    sfx_src = read_text(os.path.join(ROOT, "scripts", "v3", "sfx_lib.py"))
    sfx = re.findall(r'"(\w+)": \(\w+, -?\d+', sfx_src)
    user = os.path.join(ROOT, "public", "audio", "sfx")
    if os.path.isdir(user):
        sfx += [f[:-4] for f in os.listdir(user) if f.endswith(".wav")]
    return actions, lights, moves, exprs, sfx


def sections(text):
    """[(heading level, title, body)] for ## and ### headings"""
    out = []
    parts = re.split(r"^(#{1,3}) +(.+?) *$", text, flags=re.M)
    out.append((0, "", parts[0]))
    for i in range(1, len(parts), 3):
        out.append((len(parts[i]), parts[i + 1], parts[i + 2]))
    return out


def fields(body):
    """'Key: value' lines; repeated keys collect into a list; indented lines continue the previous value"""
    out, last = {}, None
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    for line in body.split("\n"):
        m = re.match(r"^([A-Z][A-Za-z ]*?):\s*(.*)$", line)
        if m:
            last = m.group(1).strip().lower()
            out.setdefault(last, []).append(m.group(2).strip())
        elif last and line.startswith((" ", "\t")) and line.strip():
            out[last][-1] += " " + line.strip()
    return out


def one(f, key, default=""):
    return f.get(key, [default])[0]


def empty(v):
    return not v or v.strip().lower() in ("none", "-")


def check_anchors(where, text, n_words):
    for m in re.finditer(r"\bw(\d+)\b", text):
        if int(m.group(1)) >= n_words:
            err(where, f"word anchor w{m.group(1)} is past the last word w{n_words - 1}")


def good_anchor(where, a, n_words):
    try:
        kind, idx, _ = parse_anchor(a)
    except ValueError as e:
        err(where, str(e))
        return False
    if kind == "word" and idx >= n_words:
        err(where, f"word anchor {a} is past the last word w{n_words - 1}")
        return False
    return True


def parse_sfx(where, text, n_words, known):
    out = []
    if empty(text):
        return out
    for item in [x.strip() for x in re.split(r"[,;]", text) if x.strip()]:
        m = re.match(r"^(\w+)@(\S+)(?:\s+x(\d+)(?:/(\d+))?)?(?:\s+gain\s*([+-]?\d+(?:\.\d+)?))?$", item)
        if not m:
            err(where, f"SFX entry {item!r} is not 'name@anchor [xN/period] [gain +-N]'")
            continue
        name, at, count, period, gain = m.groups()
        if name not in known:
            err(where, f"unknown sfx {name!r} (known: {', '.join(sorted(known))})")
        good_anchor(where, at, n_words)
        cue = {"name": name, "at": at}
        if count:
            if int(count) > 1 and not period:
                err(where, f"SFX {item!r}: x{count} needs a period, e.g. x{count}/14")
            cue.update(count=int(count), period=int(period or 0))
        if gain:
            cue["gain"] = float(gain)
        out.append(cue)
    return out


BEAT_TRACKS = {"CAM", "ENV", "LIGHT", "VFX", "SFX", "OUT"}
BEAT_PARTS = {"body", "head", "eyes", "brows", "mouth", "hand_f", "hand_b", "legs", "prop"}


def parse_beats(where, body, n_words, cast):
    """the '#### Beats' table of a shot (references/MOTION.md): [{at, s, track, beat}] in time order"""
    m = re.search(r"^####\s+Beats\s*$(.*?)(?=^#{1,4}\s|\Z)", body, flags=re.M | re.S)
    if not m:
        return []
    out = []
    for line in m.group(1).split("\n"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.strip().startswith("|") or set("".join(cells)) <= set("-: ") or cells[0].lower() == "at":
            continue
        if len(cells) == 3:
            cells.insert(1, "")
        if len(cells) != 4:
            err(where, f"beat row {line.strip()!r} must have the columns at | s | track | beat")
            continue
        at, s, track, beat = cells
        good_anchor(where, at, n_words)
        if track not in BEAT_TRACKS:
            who, _, part = track.partition(".")
            if who not in cast or part not in BEAT_PARTS:
                err(where, f"beat track {track!r}: use {', '.join(sorted(BEAT_TRACKS))} or <cast id>.<{'|'.join(sorted(BEAT_PARTS))}>")
        if not beat:
            err(where, f"beat row at {at} on {track} is empty")
        out.append({"at": at, "s": s, "track": track, "beat": beat})
    if out and not any(b["track"] == "CAM" for b in out):
        warn(where, "the beats have no CAM row: every setup's camera moves (MOTION.md)")
    return out


def talk_warnings(shot, secs_per_word):
    """a spoken line acts with the eyes and brows; its mouth is the engine's lip sync (CHARACTERS.md "Faces")"""
    def word(anchor):
        m = re.match(r"w(\d+)", anchor)
        return int(m.group(1)) if m else None

    for s in shot["speaks"]:
        who, (a, b) = s["id"], s["words"]
        where = f"Shot {shot['id']}"
        rows = {p: [word(x["at"]) for x in shot["beats"] if x["track"] == f"{who}.{p}"] for p in ("eyes", "brows", "mouth")}
        faces = [word(at) for line in shot["cast"] if line.split()[0].rstrip(":,") == who for at in re.findall(r"[a-z_]+@([\w+-]+)", line)]
        if any(w is not None and a <= w <= b for w in rows["mouth"]):
            warn(where, f"{who}.mouth row inside the spoken words w{a}-w{b}: speech moves the mouth by itself, key eyes or brows")
        d = sum(secs_per_word[a:b + 1])
        if d > 1.5 and not any(w is not None and a < w <= b for w in rows["eyes"] + rows["brows"] + faces):
            warn(where, f"{who} speaks for {d:.1f} s (w{a}-w{b}) with one look: change the eyes or brows on the key word")


def parse_callouts(where, text, n_words):
    if empty(text):
        return []
    found = re.findall(r"[\"“]([^\"”]+)[\"”]\s*@\s*([\w+-]+)", text)
    if not found:
        err(where, f'Callouts must be "TEXT"@anchor or none, got {text!r}')
    for _, a in found:
        good_anchor(where, a, n_words)
    return [{"text": t, "at": a} for t, a in found]


def parse_cast_map(body, cards, extras):
    out = {}
    for key, values in re.findall(r"^([a-z][a-z0-9_]*):[ \t]*(.+)$", body, re.M):
        parts = [p.strip() for p in values.split(",")]
        entry = {"card": parts[0]}
        for p in parts[1:]:
            k, _, v = p.partition(" ")
            if k == "mask":
                entry["mask"] = v.strip()
                if v.strip() not in extras:
                    err(f"Cast {key}", f"mask {v.strip()!r} is neither a library extra nor declared in Assets")
            elif k == "build" and v.strip() in ("adult", "stout", "kid"):
                entry["build"] = v.strip()
            elif k == "extras":
                entry["extras"] = [x for x in v.replace("+", " ").split() if x != "none"]
            elif k == "scale":
                entry["scale"] = float(v)
            else:
                err(f"Cast {key}", f"cannot read {p!r} (use: card, mask <extra>, build <b>, extras <a>+<b>, scale <n>)")
        if entry["card"] not in cards:
            err(f"Cast {key}", f"card {entry['card']!r} is neither a library character nor declared in Assets")
        out[key] = entry
    return out


def parse_asset(kind, aid, body):
    f = fields(body)
    desc = one(f, "description")
    if not desc:
        err(f"Assets {aid}", "missing Description:")
    bg = one(f, "background", "magenta").lower()
    if bg not in ("magenta", "green"):
        err(f"Assets {aid}", "Background must be magenta or green")
    if kind == "character":
        hw = one(f, "headwear", "low_hat")
        build = one(f, "build", "adult")
        if hw not in ("low_hat", "none", "sack", "hair"):
            err(f"Assets {aid}", "Headwear must be low_hat, none, sack or hair")
        if build not in ("adult", "stout", "kid"):
            err(f"Assets {aid}", "Build must be adult, stout or kid")
        mst = one(f, "moustache", "none")
        return {"id": aid, "text": desc, "headwear": hw, "build": build, "bg": bg, "extras": [] if empty(mst) else [mst]}
    if kind == "prop":
        if not aid.startswith("prop_"):
            err(f"Assets {aid}", "prop ids start with prop_")
        axis = one(f, "axis", "diagonal")
        if axis not in ("diagonal", "upright_top", "center"):
            err(f"Assets {aid}", "Axis must be diagonal, upright_top or center")
        return {"id": aid, "text": desc, "lengthHD": float(one(f, "length", "1.0")), "axis": axis, "bg": bg}
    if kind == "extra":
        return {"id": aid, "text": desc, "slot": one(f, "slot", "moustache"), "widthFrac": float(one(f, "width", "1.0")), "bg": bg}
    if kind == "texture":
        tile = one(f, "tile", "yes").lower().startswith("y")
        return {"id": aid, "text": desc, "tile": tile, "bg": None if tile or "background" not in f else bg, "size": [2048, 2048] if tile else [1024, 1024]}
    back = one(f, "backdrop", "none")
    return {"id": aid, "description": desc, "second_time": one(f, "second time", "night"), "backdrop": None if empty(back) else back}


def estimate(tokens):
    """rough seconds per word at the target pace, longer for long words and punctuation"""
    weights = []
    for t in tokens:
        w = len(norm_word(t)) + 3.0
        if re.search(r"[.!?][\"”')]*$", t):
            w += 5
        elif re.search(r"[,:;—–]$", t):
            w += 3
        weights.append(w)
    total = len(tokens) / PACE_WPS
    return [total * w / sum(weights) for w in weights]


def parse_music_arc(secs, n_words):
    """'## Music arc' lines 'mood@wN' or 'cut@wN [secs]' -> [{at, mood | cut, dur}] in order; None when absent"""
    body = next((b for lv, t, b in secs if lv == 2 and t.strip().lower() == "music arc"), None)
    if body is None:
        return None
    out = []
    for line in re.sub(r"<!--.*?-->", "", body, flags=re.S).split("\n"):
        line = line.strip().lstrip("-* ").strip()
        if not line:
            continue
        m = re.match(r"^([a-z_]+)@(\S+?)(?:\s+([\d.]+)\s*s?)?$", line)
        if not m:
            err("Music arc", f"{line!r} is not 'mood@wN' or 'cut@wN [seconds]'")
            continue
        name, at, dur = m.groups()
        good_anchor("Music arc", at, n_words)
        if name == "cut":
            cue = {"at": at, "cut": True, "dur": float(dur or 0.5)}
            if not 0.3 <= cue["dur"] <= 0.8:
                warn("Music arc", f"{line!r}: keep silence drops 0.3-0.8 s")
        else:
            cue = {"at": at, "mood": name}
        out.append(cue)
    return out


def story_narration(path):
    if not os.path.exists(path):
        return None
    text = re.sub(r"<!--.*?-->", "", read_text(path), flags=re.S)
    m = re.search(r"^## Narration[^\n]*\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    return m.group(1).strip() if m else None


def build(slug):
    folder = episode_dir(slug)
    path = os.path.join(folder, "SCRIPT.md")
    if not os.path.exists(path):
        die(f"missing {rel(path)}")
    text = re.sub(r"<!--.*?-->", "", read_text(path), flags=re.S)  # headings inside comments are not sections
    secs = sections(text)
    actions, lights, moves, exprs, sfx_names = engine_names()
    lib = library()
    head = fields(secs[0][2] + "".join(b for lv, _, b in secs[1:2] if lv == 1))

    # assets
    assets = {"characters": [], "extras": [], "props": [], "textures": [], "locations": []}
    in_assets = False
    cast_body = ""
    shot_secs = []
    if not any(lv == 2 and t.strip().lower() == "light arc" for lv, t, _ in secs):
        warn("Light arc", "no '## Light arc' section: plan which light each act uses and where it fades (WORLD.md)")
    for lv, title, body in secs:
        if lv == 2:
            in_assets = title.strip().lower() == "assets"
            if title.strip().lower() == "cast":
                cast_body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
            m = re.match(r"Shot (\w+)$", title.strip())
            if m:
                shot_secs.append((m.group(1), body))
        elif lv == 3 and in_assets:
            m = re.match(r"(character|extra|prop|texture|location) +([a-z][a-z0-9_]*)$", title.strip())
            if not m:
                err("Assets", f"heading {title!r} must be '### character|extra|prop|location|texture <id>'")
                continue
            kind, aid = m.groups()
            assets[kind + "s"].append(parse_asset(kind, aid, body))

    cards = {c["id"] for c in lib["characters"]} | {c["id"] for c in assets["characters"]}
    # v4.2 characters composed from parts (scripts/v4/compose_card.py): the library's and this video's recipes
    for src_dir in ("lib", slug):
        path = os.path.join(ROOT, "assets_src", "v4", src_dir, "recipes.json")
        if os.path.exists(path):
            cards |= {r["id"] for r in json.load(open(path))}
    extras = {c["id"] for c in lib["extras"]} | {c["id"] for c in assets["extras"]}
    props = {c["id"] for c in lib["props"]} | {c["id"] for c in assets["props"]}
    locations = LOCATIONS + [x["id"] for x in assets["locations"]]
    for loc in assets["locations"]:
        if loc["id"] in LOCATIONS:
            warn("Assets", f"location {loc['id']} already exists in the engine")
    cast = parse_cast_map(cast_body, cards, extras)
    if not cast:
        err("Cast", "the '## Cast' section is missing or empty (lines like 'farmer: farmer')")
    if not shot_secs:
        die(f"{rel(path)}: no '## Shot <id>' sections")

    # narration first: anchors need the word count
    shots_raw = [(sid, fields(body), body) for sid, body in shot_secs]
    # library props by their first noun (prop_sword_sheathed -> sword), for the "named but not staged" check
    prop_nouns = {p["id"]: p["id"].split("_")[1] for p in library().get("props", [])
                  if len(p["id"].split("_")) > 1 and len(p["id"].split("_")[1]) > 2}
    tokens, ranges = [], []
    for sid, f, _ in shots_raw:
        part = tokenize(one(f, "narration"))
        ranges.append((len(tokens), len(tokens) + len(part) - 1))
        tokens += part
    n = len(tokens)

    shots, seen, props_used = [], set(), set()
    for (sid, f, raw), (a, b) in zip(shots_raw, ranges):
        where = f"Shot {sid}"
        if sid in seen:
            err(where, "duplicate shot id")
        seen.add(sid)
        for key in SHOT_FIELDS:
            if key not in f:
                err(where, f"missing '{key.capitalize()}:' line (write 'none' if there is nothing)")
        # v4 direction lines (MOTION.md, WORLD.md, CAMERA.md): warnings, so older scripts still build
        for key, rule in DIRECTION_FIELDS.items():
            if key not in f:
                warn(where, f"missing '{key.capitalize()}:' line: {rule}")
        # an object the narration names must be staged in the setup (Cast / Continuity / Beats), even when negated
        said = {norm_word(w) for w in tokenize(one(f, "narration"))}
        staging = re.sub(r"(?im)^narration:.*$", "", raw).lower()
        for pid, noun in prop_nouns.items():
            if (noun in said or noun + "s" in said) and noun not in staging and pid not in staging:
                warn(where, f"the line names '{noun}' but the setup never stages it ({pid}): show it (Continuity, Beats)")
        if b < a:
            err(where, "the shot has no narration words")
        m = re.match(r"^w(\d+)(?:\s*-\s*w(\d+))?", one(f, "words"))
        if not m:
            err(where, f"Words must look like w0-w8, got {one(f, 'words')!r}")
        elif (int(m.group(1)), int(m.group(2) or m.group(1))) != (a, b):
            err(where, f"Words says {one(f, 'words')!r} but its narration is w{a}-w{b}")

        loc = re.match(r"^([a-z_]+)\s*(?:\|\s*Light:\s*([a-z_]+))?", one(f, "location"))
        location = loc.group(1) if loc else ""
        light = (loc.group(2) if loc else None) or one(f, "light")
        if location not in locations:
            err(where, f"unknown location {location!r} (use {', '.join(locations)}, or declare it in Assets)")
        if light not in lights:
            err(where, f"unknown light {light!r} (use {', '.join(lights)})")

        camera = one(f, "camera")
        used = [t for t in re.findall(r"\b[A-Z][A-Z_]{3,}\b", camera) if "_" in t or t in moves or t in ("DRIFT", "FOLLOW")]
        for mv in used:
            if mv not in moves:
                err(where, f"unknown camera move {mv} (use {', '.join(moves)})")
        if not set(used) & {"HOLD_PUSH", "HANDHELD_SWAY", "DRIFT", "FOLLOW", "FLY_THROUGH", "CRANE_DOWN"}:
            warn(where, "no HOLD_PUSH or other slow motion: every hold needs one")
        check_anchors(where, camera, n)

        cast_lines = [c for c in f.get("cast", []) if not empty(c)]
        for line in cast_lines:
            who = re.match(r"^([a-z][a-z0-9_]*)", line)
            if not who or who.group(1) not in cast:
                err(where, f"cast line {line!r} must start with an id from the '## Cast' section")
            for act in re.findall(r"\baction\s+([a-z_]+)", line):
                if act not in actions:
                    err(where, f"unknown action {act!r} (use {', '.join(actions)})")
                elif act in action_props:
                    props_used.add(action_props[act])
            for block in re.findall(r"\bexpr\s+((?:[a-z_]+@[\w+-]+[\s,]*)+)", line):
                for name, at in re.findall(r"([a-z_]+)@([\w+-]+)", block):
                    if name not in exprs:
                        err(where, f"unknown expression {name!r} (use {', '.join(exprs)})")
                    good_anchor(where, at.rstrip(",;"), n)
            check_anchors(where, line, n)

        speaks = []
        for s in f.get("speaks", []):
            if empty(s):
                continue
            found = re.findall(r"([a-z][a-z0-9_]*)\s+w(\d+)\s*-\s*w(\d+)", s)
            if not found:
                err(where, f"Speaks must be 'id wA-wB' or none, got {s!r}")
            for who, x, y in found:
                if who not in cast:
                    err(where, f"Speaks: {who!r} is not in the cast")
                check_anchors(where, f"w{x} w{y}", n)
                speaks.append({"id": who, "words": [int(x), int(y)]})

        whole = " ".join(v for values in f.values() for v in values)
        for p in re.findall(r"\bprop_\w+", whole):
            if p not in props:
                err(where, f"unknown prop {p} (declare it in Assets)")
            props_used.add(p)
        check_anchors(where, one(f, "vfx") + " " + one(f, "world"), n)

        shot = {
            "id": sid, "words": [a, b], "narration": one(f, "narration"), "look": one(f, "look"),
            "location": location, "light": light, "imitates": one(f, "imitates"), "camera": camera,
            "cast": cast_lines, "world": one(f, "world"), "motion": one(f, "motion"), "vfx": one(f, "vfx"),
            "sfx": parse_sfx(where, ", ".join(x for x in f.get("sfx", []) if not empty(x)), n, sfx_names),
            "callouts": parse_callouts(where, "; ".join(x for x in f.get("callouts", []) if not empty(x)), n),
            "speaks": speaks, "beats": parse_beats(where, raw, n, cast),
        }
        shots.append(shot)

    # narration against the approved story (also keeps its paragraphs)
    narration = " ".join(s["narration"] for s in shots)
    story = story_narration(os.path.join(folder, "STORY.md"))
    if story:
        a = [norm_word(t) for t in tokenize(story)]
        b = [norm_word(t) for t in tokens]
        if a != b:
            i = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            got = " ".join(tokens[max(0, i - 3): i + 4])
            err("Narration", f"the shots do not match STORY.md from word {i} (near '{got}'; story {len(a)} words, script {len(b)})")
        else:
            # the shots' [voice:..] tags go back in front of their words, so the quotes keep their own voices
            tagged, k0 = list(tokens), 0
            for s in shots:
                for t in VOICE_TAG.finditer(s["narration"]):
                    i = k0 + len(tokenize(s["narration"][:t.start()]))
                    tagged[i] = f"{t.group(0).strip()} {tagged[i]}"
                k0 += len(tokenize(s["narration"]))
            paragraphs, k = [], 0
            for para in re.split(r"\n\s*\n", story):
                m = len(tokenize(para))
                paragraphs.append(" ".join(tagged[k:k + m]))
                k += m
            narration = "\n\n".join(paragraphs)
    else:
        warn("Narration", "no STORY.md with a '## Narration' section to check against")

    # place variety and SFX vocabulary (warnings only)
    counts = {}
    for s in shots:
        counts[s["location"]] = counts.get(s["location"], 0) + 1
    top, top_n = max(counts.items(), key=lambda kv: kv[1])
    if len(counts) < 2:
        warn("Locations", f"only {top} is used: aim for 2-3 places (approach / duel / cutaway)")
    elif top_n / len(shots) > 0.7:
        warn("Locations", f"{top} takes {top_n} of {len(shots)} setups ({top_n * 100 // len(shots)}%): keep it under 70%")
    cues = [c["name"] for s in shots for c in s["sfx"]]
    ui = sum(c in ("pop", "ding", "whoosh") for c in cues)
    if cues and ui / len(cues) > 0.4:
        warn("SFX", f"pop/ding/whoosh are {ui} of {len(cues)} cues: name concrete foley (pour, gulp, clink, thud, cloth)")

    by_id = {sid: f for sid, f, _ in shots_raw}
    # one actor at the same scale and angle three setups running (MOTION.md anti-repetition)
    def framing(s):
        cam = one(by_id[s["id"]], "camera").split("|")[0].lower()
        size = re.search(r"\b(ecu|mcu|cu|ms|medium|mls|wide|macro)\b", cam)
        who = next((c for c in re.findall(r"[a-z_]+", cam) if c in cast), None)
        angle = re.findall(r"\b(low|high|ots|over the shoulder|profile|behind)\b", cam)
        return (who, size.group(1) if size else None, " ".join(sorted(set(angle))) or "front") if who and size else None
    keys = [framing(s) for s in shots]
    for i in range(2, len(keys)):
        if keys[i] and keys[i] == keys[i - 1] == keys[i - 2]:
            warn(f"Shot {shots[i]['id']}", f"{keys[i][0]} at {keys[i][1]} {keys[i][2]} three setups running: vary the angle (OTS, low hero, profile, high)")

    # every Acting verb gets a foley cue in AUDIO_CUES.md (MOTION.md; the user places the audio)
    cues_path = os.path.join(folder, "AUDIO_CUES.md")
    if os.path.exists(cues_path):
        rows = [r for r in read_text(cues_path).split("\n") if r.startswith("|")]
        for s in shots:
            verbs = re.findall(r'"([^"]+)"\s*(?:\([^)]*\)\s*)?->', one(by_id[s["id"]], "acting"))
            have = sum(bool(re.search(rf"\b{re.escape(s['id'])}\b", r)) for r in rows)
            if len(verbs) > have:
                warn(f"Shot {s['id']}", f"{len(verbs)} Acting verb(s) ({', '.join(verbs)}) but {have} cue row(s) in AUDIO_CUES.md")
    else:
        warn("Audio", "no AUDIO_CUES.md yet: every Acting verb needs a foley cue (MOTION.md)")

    # estimated cut rhythm
    secs_per_word = estimate(tokens)
    lengths = []
    for s in shots:
        a, b = s["words"]
        d = sum(secs_per_word[a:b + 1])
        lengths.append(d)
        talk_warnings(s, secs_per_word)
        if d * 30 < MIN_FRAMES:
            warn(f"Shot {s['id']}", f"about {d * 30:.0f} frames: under {MIN_FRAMES}, build_timeline would merge it")
        else:
            # reference: 1.8-3.7 eased moves per 10 s (LOOK_TARGETS "Camera")
            eased = len(re.findall(r"\b(GLIDE|FLY_THROUGH|CRANE_UP|CRANE_DOWN|REVEAL_OUT|SNAP_IN|TRAVEL)\b", one(by_id[s["id"]], "camera")))
            if d > 5.0 and eased < d / 5:
                warn(f"Shot {s['id']}", f"about {d:.1f} s with {eased} eased moves: aim for about 3 per 10 s (MOTION.md)")
            elif eased > max(1, d / 2):
                warn(f"Shot {s['id']}", f"about {d:.1f} s with {eased} eased moves: busier than the reference (about 3 per 10 s)")
            arc = re.search(r"\bARC\s+(-?\d+(?:\.\d+)?)", one(by_id[s["id"]], "camera"))
            if not arc or abs(float(arc.group(1))) < 3 * d:
                warn(f"Shot {s['id']}", f"base drift {'missing' if not arc else 'ARC ' + arc.group(1)}: use ARC about {5 * d:.0f} (5 deg per second of setup) + HOLD_PUSH 0.004 (MOTION.md)")
    # every setup after the first is a hard cut: one camera travels between beats instead (CAMERA.md, LOOK_TARGETS.md)
    if len(shots) - 1 > 6:
        warn("Rhythm", f"{len(shots) - 1} hard cuts (max 6): join places with a FLY_THROUGH travel and reframe with GLIDEs inside a setup")

    header = lambda k, d="": one(head, k, d)  # noqa: E731
    default_cards = {c["id"]: c for c in lib["characters"]}
    used_extras = set()
    for entry in cast.values():
        used_extras |= set(entry.get("extras", default_cards.get(entry["card"], {}).get("extras", [])))
        if entry.get("mask"):
            used_extras.add(entry["mask"])
    music = header("music")
    arc = parse_music_arc(secs, n)
    if arc is None:
        warn("Music arc", "no '## Music arc' section: plan moods and one silence drop (AUDIO_VOICE.md)")
    elif not any("cut" in c for c in arc):
        warn("Music arc", "no 'cut@wN' silence drop before the payoff")
    sign = header("sign")
    data = {
        "slug": slug, "title": header("title", slug), "voice": header("voice"), "pace": float(header("pace", str(PACE_WPS))),
        "captions": header("captions", "single_word"), "music": arc or (None if empty(music) or music.strip().lower() == "auto" else music),
        "sign": None if empty(sign) else sign.replace("|", "\n").strip('"'),
        "narration": narration, "word_count": n, "shots": shots, "cast": cast, "assets": assets,
        "cards": sorted({e["card"] for e in cast.values()} | used_extras), "propsUsed": sorted(props_used),
    }
    return data, lengths


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--words", action="store_true", help="print the narration with word indices and stop")
    args = ap.parse_args()

    if args.words:
        text = read_text(os.path.join(episode_dir(args.slug), "SCRIPT.md"))
        toks = []
        for lv, title, body in sections(text):
            if lv == 2 and title.startswith("Shot "):
                toks += tokenize(one(fields(body), "narration"))
        if not toks:
            story = story_narration(os.path.join(episode_dir(args.slug), "STORY.md"))
            toks = tokenize(story or "")
        print(" ".join(f"w{i}:{t}" for i, t in enumerate(toks)))
        return

    data, lengths = build(args.slug)
    for w in warnings:
        print("WARNING " + w)
    if errors:
        for e in errors:
            print("ERROR " + e, file=sys.stderr)
        print(f"{len(errors)} error(s); script.json not written", file=sys.stderr)
        sys.exit(1)
    out = os.path.join(episode_dir(args.slug), "script.json")
    write_json(out, data)
    print(f"wrote {rel(out)}: {data['word_count']} words, {len(data['shots'])} shots, "
          f"about {data['word_count'] / PACE_WPS:.0f} s, mean shot {sum(lengths) / len(lengths):.2f} s, "
          f"cards {len(data['cards'])}, props {len(data['propsUsed'])}")


if __name__ == "__main__":
    main()
