#!/usr/bin/env python3
"""Folders and code skeletons of one video.

  python3 scripts/v3/new_episode.py --slug <slug>              # phase 0: create the folders
  python3 scripts/v3/new_episode.py --slug <slug> --scaffold   # phase 6: index.ts, cast.ts, shots.ts from script.json
  python3 scripts/v3/new_episode.py --slug <slug> --register   # add the episode to the v3 registry

An older (pre-v3) episode that already uses src/episodes/<slug>/ is moved to src/episodes/_legacy_v2/<slug>/
and its imports are rewritten. Existing files are never overwritten (--force rewrites the scaffold).
"""
import argparse
import json
import os
import re
import shutil

from common import ROOT, SKILL_DIR, check_slug, die, episode_dir, read_json, read_text, rel, write_text

EPISODES = os.path.join(ROOT, "src", "episodes")
REGISTRY = os.path.join(ROOT, "src", "engine", "v3", "episode", "registry.ts")


def const_name(slug):
    return ("EP_" if slug[0].isdigit() else "") + slug.upper()


def move_legacy(slug):
    folder = episode_dir(slug)
    if not os.path.isdir(folder):
        return
    names = os.listdir(folder)
    is_v3 = any(n in names for n in ("STORY.md", "script.json", "shots.ts"))
    has_code = any(n.endswith((".ts", ".tsx")) for n in names)
    if is_v3 or not has_code:
        return
    target = os.path.join(EPISODES, "_legacy_v2", slug)
    if os.path.exists(target):
        die(f"{rel(target)} already exists; sort the two folders out by hand")
    os.makedirs(os.path.dirname(target), exist_ok=True)
    shutil.move(folder, target)
    for base, _, files in os.walk(target):
        for f in files:
            if f.endswith((".ts", ".tsx")):
                path = os.path.join(base, f)
                with open(path, encoding="utf-8", newline="") as h:
                    text = h.read()
                new = re.sub(r'(["\'])\.\./\.\./', r"\1../../../", text)
                if new != text:
                    with open(path, "w", encoding="utf-8", newline="") as h:
                        h.write(new)
    for importer, prefix in ((os.path.join(ROOT, "src", "Root.tsx"), "./episodes/"), (os.path.join(EPISODES, "index.ts"), "./")):
        if not os.path.exists(importer):
            continue
        with open(importer, encoding="utf-8", newline="") as h:
            text = h.read()
        new = re.sub(rf'(["\']){re.escape(prefix)}{slug}(?=["\'/])', rf"\1{prefix}_legacy_v2/{slug}", text)
        if new != text:
            with open(importer, "w", encoding="utf-8", newline="") as h:
                h.write(new)
    print(f"moved the older episode to {rel(target)} (commit this with the new episode)")


def ts(value):
    """a Python value as a compact TypeScript literal"""
    if isinstance(value, dict):
        return "{ " + ", ".join(f"{k}: {ts(v)}" for k, v in value.items()) + " }" if value else "{}"
    if isinstance(value, list):
        return "[" + ", ".join(ts(v) for v in value) + "]"
    return json.dumps(value, ensure_ascii=False)


def comment(label, text):
    return f"    // {label}: {' '.join(str(text).split())}"


def shot_skeleton(shot):
    sizes = {"porch": ([7.3, 1.45, -1.6], [7.2, 1.15, -5.4], 40), "town_square": ([0, 1.7, 6], [0, 1.5, -2], 38),
             "macro_ground": ([0.2, 0.35, 1.1], [0, 0.15, 0], 30), "macro_tabletop": ([0, 1.35, 0.9], [0, 0.78, 0], 32)}
    pos, target, fov = sizes.get(shot["location"], ([0, 1.35, 5.0], [0, 1.15, 0], 36))
    lines = ["  {", comment("narration", shot["narration"]), comment("look", shot.get("look", ""))]
    lines.append(f'    id: "{shot["id"]}",')
    lines.append(f'    location: "{shot["location"]}",')
    lines.append(f'    light: "{shot["light"]}",')
    lines.append(comment("camera", shot.get("camera", "")))
    lines.append(f"    camera: {{ pos: {ts(pos)}, target: {ts(target)}, fov: {fov}, moves: [{{ type: \"HOLD_PUSH\", rate: 0.002 }}] }},")
    for c in shot.get("cast", []):
        lines.append(comment("cast", c))
    ids = []
    for c in shot.get("cast", []):
        who = re.match(r"^([a-z][a-z0-9_]*)", c)
        if who and who.group(1) not in ids:
            ids.append(who.group(1))
    if ids:
        speaks = {}
        for s in shot.get("speaks", []):
            speaks.setdefault(s["id"], []).append(s["words"])
        lines.append("    cast: [")
        for i, who in enumerate(ids):
            x = round((i - (len(ids) - 1) / 2) * 1.2, 2)
            extra = f", speaks: {ts(speaks[who])}" if who in speaks else ""
            lines.append(f'      {{ id: "{who}", at: [{x}, 0, 0.4], facing: 0, expr: "neutral"{extra} }},')
        lines.append("    ],")
    for key in ("world", "motion", "vfx"):
        if shot.get(key) and str(shot[key]).lower() != "none":
            lines.append(comment(key, shot[key]))
    if shot.get("callouts"):
        lines.append(f"    callouts: {ts(shot['callouts'])},")
    lines.append("  },")
    return "\n".join(lines)


def scaffold(slug, force):
    folder = episode_dir(slug)
    script = read_json(os.path.join(folder, "script.json"))
    values = {
        "__SLUG__": slug, "__ID__": slug.replace("_", "-"), "__CONST__": const_name(slug), "__TITLE__": script.get("title", slug),
        "__CAST__": "\n".join(f"  {k}: {ts(v)}," for k, v in script["cast"].items()),
        "__SHOTS__": "\n".join(shot_skeleton(s) for s in script["shots"]),
    }
    for name in ("index.ts", "cast.ts", "shots.ts"):
        out = os.path.join(folder, name)
        if os.path.exists(out) and not force:
            print(f"kept {rel(out)} (exists)")
            continue
        text = read_text(os.path.join(SKILL_DIR, "templates", "episode", name))
        for key, value in values.items():
            text = text.replace(key, value)
        write_text(out, text)
        print(f"wrote {rel(out)}")


def register(slug):
    folder = episode_dir(slug)
    if not os.path.exists(os.path.join(folder, "index.ts")):
        die(f"no {rel(folder)}/index.ts; run --scaffold first")
    for suffix in ("timeline", "words", "env"):
        if not os.path.exists(os.path.join(ROOT, "public", "audio", f"{slug}_{suffix}.json")):
            die(f"missing public/audio/{slug}_{suffix}.json; run the voice and timeline steps first")
    with open(REGISTRY, encoding="utf-8", newline="") as h:
        text = h.read()
    nl = "\r\n" if "\r\n" in text else "\n"
    text = text.replace("\r\n", "\n")
    line = f'import {{ {const_name(slug)} }} from "../../../episodes/{slug}";'
    if line in text:
        print("already registered")
        return
    text = text.replace('import type { EpisodeV3Def } from "./types";', f'import type {{ EpisodeV3Def }} from "./types";\n{line}')
    m = re.search(r"export const V3_EPISODES: EpisodeV3Def\[\] = \[(.*?)\];", text, re.S)
    if not m:
        die("cannot find V3_EPISODES in the registry")
    items = [x.strip() for x in m.group(1).split(",") if x.strip()] + [const_name(slug)]
    block = "export const V3_EPISODES: EpisodeV3Def[] = [\n" + "".join(f"  {x},\n" for x in items) + "];"
    text = text[: m.start()] + block + text[m.end():]
    with open(REGISTRY, "w", encoding="utf-8", newline="") as h:
        h.write(text.replace("\n", nl))
    print(f"registered {const_name(slug)}: compositions {slug.replace('_', '-')} and {slug.replace('_', '-')}Draft")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--scaffold", action="store_true")
    ap.add_argument("--register", action="store_true")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    slug = check_slug(args.slug)
    if args.scaffold:
        scaffold(slug, args.force)
    if args.register:
        register(slug)
    if not args.scaffold and not args.register:
        move_legacy(slug)
        os.makedirs(episode_dir(slug), exist_ok=True)
        os.makedirs(os.path.join(ROOT, "assets_src", "v4", slug, "raw"), exist_ok=True)
        write_text(os.path.join(ROOT, "assets_src", "v4", slug, "raw", ".gitkeep"), "")
        print(f"ready: src/episodes/{slug}/ and assets_src/v4/{slug}/raw/")


if __name__ == "__main__":
    main()
