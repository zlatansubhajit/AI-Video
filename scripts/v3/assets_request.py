#!/usr/bin/env python3
"""Write (and check) the image-asset request for the library or for one video.

  python3 scripts/v3/assets_request.py --lib                 # shared library request
  python3 scripts/v3/assets_request.py --slug <slug>         # per-video request (from script.json)
  python3 scripts/v3/assets_request.py --slug <slug> --check
  python3 scripts/v3/assets_request.py --check assets_src/v4/lib/ASSETS_REQUEST.md

Each request folder gets ASSETS_REQUEST.md (for the person) and request.json
(the same entries, read by the ingest scripts)."""
import argparse
import os
import re
import sys

from common import ROOT, PROMPTS, SKILL_DIR, check_slug, die, episode_dir, library, read_json, read_text, rel, write_json, write_text

BG = {"magenta": "magenta #FF00FF", "green": "green #00FF00"}


def block(name, n=0):
    blocks = re.findall(r"```\n(.*?)```", read_text(os.path.join(PROMPTS, name)), re.S)
    return blocks[n].strip()


def character_entry(c, folder):
    prompt = block("bust_card.md").replace("<CHARACTER>", c["text"]).replace("<BG>", BG[c.get("bg", "magenta")])
    extras = c.get("extras", [])
    if c.get("headwear") == "sack":
        prompt += "\n(For this asset ignore the blank-white-head rule: the whole head is the sack.)"
    return dict(id=c["id"], type="character", size=[1024, 1536], bg=c.get("bg", "magenta"), prompt=prompt,
                headwear=c.get("headwear", "none"), build=c.get("build", "adult"), extras=extras, path=f"{folder}/raw/{c['id']}.png")


def extra_entry(e, folder):
    prompt = block("extras.md").replace("<BG>", BG[e.get("bg", "magenta")]).replace("<BODY>", e["text"])
    return dict(id=e["id"], type="extra", size=[1024, 1024], bg=e.get("bg", "magenta"), prompt=prompt,
                slot=e.get("slot", "moustache"), widthFrac=e.get("widthFrac", 1.0), path=f"{folder}/raw/{e['id']}.png")


def prop_entry(p, folder):
    tpl = block("props.md")
    axis = p.get("axis", "diagonal")
    if axis != "diagonal":
        upright = ("One isolated object drawn UPRIGHT with its handle at the top" if axis == "upright_top"
                   else "One isolated object seen straight on")
        tpl = re.sub(r"One isolated object drawn DIAGONALLY with its grip end at the bottom-left and the working end at the top-right", upright, tpl)
    prompt = tpl.replace("<BODY>", p["text"]).replace("magenta #FF00FF", BG[p.get("bg", "magenta")])
    return dict(id=p["id"], type="prop", size=[1024, 1024], bg=p.get("bg", "magenta"), prompt=prompt,
                lengthHD=p.get("lengthHD", 1.0), axis=axis, noMirror=bool(p.get("noMirror")), path=f"{folder}/raw/{p['id']}.png")


def texture_entry(t, folder):
    size = t.get("size", [2048, 2048])
    if t.get("tile", True):
        prompt = block("textures.md", 0).replace("<BODY>", t["text"])
    else:
        bgline = f" Flat solid {BG[t['bg']]} background." if t.get("bg") else ""
        prompt = block("textures.md", 1).replace("<SIZE>", f"{size[0]}x{size[1]}").replace("<BODY>", t["text"]).replace("<BGLINE>", bgline)
    return dict(id=t["id"], type="texture", size=size, bg=t.get("bg"), tile=t.get("tile", True), prompt=prompt, path=f"{folder}/raw/{t['id']}.png")


def sheet_entry(s, folder):
    def describe(it):
        name = re.sub(r"^(eye|brow|mouth)_", "", it["id"]).replace("_", " ")
        extra = it["text"].strip()
        return f"{name} {extra}" if extra.startswith("(") else (f"{name} ({extra})" if extra else name)
    items = "; ".join(f"{i + 1}) {describe(it)}" for i, it in enumerate(s["items"]))
    note = f" {s['note']}." if s.get("note") else ""
    prompt = block("face_features.md").replace("<ROWS>", str(s["rows"])).replace("<COLS>", str(s["cols"])) + f"\nItems, left to right and top to bottom:{note} {items}."
    return dict(id=s["id"], type="sheet", sheet=s["sheet"], size=[1024, 1024], bg="magenta", prompt=prompt, count=len(s["items"]), path=f"{folder}/raw/{s['id']}.png")


def lib_entries():
    lib, folder = library(), "assets_src/v4/lib"
    out = [dict(id="style_master", type="reference", size=[1024, 1536], bg="magenta", prompt=block("style_master.md"), path=f"{folder}/raw/style_master.png"),
           dict(id="ref_expressions", type="reference", optional=True, size=[2048, 1024], bg="magenta", prompt=block("face_features.md", 1), path=f"{folder}/raw/ref_expressions.png")]
    out += [sheet_entry(s, folder) for s in lib["sheets"]]
    out += [character_entry(c, folder) for c in lib["characters"]]
    out += [extra_entry(e, folder) for e in lib["extras"]]
    out += [prop_entry(p, folder) for p in lib["props"]]
    out += [texture_entry(t, folder) for t in lib["textures"]]
    return out


def slug_entries(slug):
    script = read_json(os.path.join(episode_dir(slug), "script.json"))
    assets = script.get("assets", {})
    lib, folder = library(), f"assets_src/v4/{slug}"
    have = {x["id"] for key in ("characters", "extras", "props", "textures") for x in lib[key]}
    out = []
    for c in assets.get("characters", []):
        if c["id"] not in have:
            out.append(character_entry(dict(c, extras=[c["moustache"]] if c.get("moustache") not in (None, "none") else c.get("extras", [])), folder))
    for e in assets.get("extras", []):
        if e["id"] not in have:
            out.append(extra_entry(e, folder))
    for p in assets.get("props", []):
        if p["id"] not in have:
            out.append(prop_entry(p, folder))
    for t in assets.get("textures", []):
        if t["id"] not in have:
            out.append(texture_entry(t, folder))
    env = read_text(os.path.join(PROMPTS, "environment_sheets.md"))
    blocks = re.findall(r"```\n(.*?)```", env, re.S)
    for loc in assets.get("locations", []):
        prompt = blocks[0].strip().replace("<LOCATION DESCRIPTION>", loc["description"]).replace("<SECOND TIME OF DAY>", loc.get("second_time") or "night")
        out.append(dict(id=f"{loc['id']}_concept", type="concept", size=[2048, 1152], bg=None, prompt=prompt, path=f"{folder}/raw/{loc['id']}_concept.png"))
        if loc.get("backdrop"):
            prompt = blocks[1].strip().replace("<HILLS/FOREST/CITY SKYLINE>", loc["backdrop"])
            out.append(dict(id=f"{loc['id']}_backdrop", type="backdrop", optional=True, size=[4096, 1024], bg="magenta", prompt=prompt, path=f"{folder}/raw/{loc['id']}_backdrop.png"))
    used = sorted(set(script.get("cards", [])) | set(script.get("propsUsed", [])))
    reuse = [u for u in used if u in have]
    return out, reuse


def render_md(title, entries, reuse, check_cmd):
    rules = read_text(os.path.join(SKILL_DIR, "templates", "ASSETS_REQUEST.md"))
    parts = []
    for e in entries:
        meta = [f"- Type: {e['type']}" + (" (optional)" if e.get("optional") else "")]
        meta.append(f"- Size: {e['size'][0]}x{e['size'][1]}")
        meta.append(f"- Background: {BG[e['bg']] if e.get('bg') else 'none (full image)'}")
        if e["type"] == "character":
            meta.append(f"- headwear: {e['headwear']} | build: {e['build']} | extras: {', '.join(e['extras']) or 'none'}")
        meta.append(f"- Save as: `{e['path']}`")
        parts.append(f"### {e['id']}\n" + "\n".join(meta) + f"\n\n```\n{e['prompt']}\n```\n")
    checklist = "\n".join(f"- [ ] `{e['path']}`" + (" (optional)" if e.get("optional") else "") for e in entries)
    reuse_txt = ("\n".join(f"- {r}: already available, no action" for r in reuse)) if reuse else "- none"
    required = sum(1 for e in entries if not e.get("optional"))
    return (rules.replace("<TITLE>", title).replace("<COUNT>", str(required)).replace("<REUSE>", reuse_txt)
            .replace("<CHECK_COMMAND>", check_cmd).replace("<CHECKLIST>", checklist).replace("<ENTRIES>", "\n".join(parts)))


def check(md_path):
    md = read_text(md_path)
    paths = re.findall(r"^- \[[ x]\] `([^`]+)`( \(optional\))?", md, re.M)
    if not paths:
        request = read_json(os.path.join(os.path.dirname(md_path), "request.json"), default={})
        if request.get("entries") == []:
            print("OK: no new files were requested.")
            return 0
        die(f"{rel(md_path)}: no checklist entries found")
    missing, small = [], []
    sizes = {e["path"]: e["size"] for e in read_json(os.path.join(os.path.dirname(md_path), "request.json"), default={"entries": []})["entries"]}
    for p, opt in paths:
        full = os.path.join(ROOT, p)
        if not os.path.isfile(full):
            if not opt:
                missing.append(p)
            continue
        try:
            from PIL import Image
            with Image.open(full) as im:
                im.verify()
            with Image.open(full) as im:
                want = sizes.get(p)
                if want and max(im.size) < 0.6 * max(want):
                    small.append(f"{p} is {im.size[0]}x{im.size[1]}, asked for {want[0]}x{want[1]}")
        except ImportError:
            pass
        except Exception as exc:  # noqa: BLE001 - report any unreadable file
            missing.append(f"{p} (not a readable image: {exc})")
    for s in small:
        print("WARNING: " + s)
    if missing:
        print(f"{len(missing)} of {len(paths)} files missing:")
        for m in missing:
            print("  " + m)
        return 1
    print(f"OK: every required file is present ({len(paths)} listed).")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lib", action="store_true")
    ap.add_argument("--slug")
    ap.add_argument("--check", nargs="?", const=True, default=False, help="check files (optionally pass the ASSETS_REQUEST.md path)")
    args = ap.parse_args()

    if args.check:
        if isinstance(args.check, str):
            path = os.path.abspath(args.check)
        else:
            folder = check_slug(args.slug) if args.slug else "lib"
            path = os.path.join(ROOT, "assets_src", "v4", folder, "ASSETS_REQUEST.md")
        sys.exit(check(path))

    if args.lib:
        folder, entries, reuse, title = "lib", lib_entries(), [], "shared v3 library"
        cmd = "python3 scripts/v3/assets_request.py --check assets_src/v4/lib/ASSETS_REQUEST.md"
    elif args.slug:
        folder = check_slug(args.slug)
        entries, reuse = slug_entries(folder)
        title = folder
        cmd = f"python3 scripts/v3/assets_request.py --slug {folder} --check"
    else:
        ap.error("use --lib, --slug or --check")

    out_dir = os.path.join(ROOT, "assets_src", "v4", folder)
    os.makedirs(os.path.join(out_dir, "raw"), exist_ok=True)
    if not entries:
        print(f"No new assets needed for {folder}: everything comes from the library.")
        write_json(os.path.join(out_dir, "request.json"), {"entries": [], "reuse": reuse})
        have_lib = os.path.exists(os.path.join(ROOT, "public", "assets", "v3", "lib", "manifest.json"))
        note = ("The shared library is already ingested (public/assets/v3/lib/)." if have_lib else
                "The shared library has not been ingested yet: generate it from `assets_src/v4/lib/ASSETS_REQUEST.md` first.")
        write_text(os.path.join(out_dir, "ASSETS_REQUEST.md"),
                   f"# Assets: {title}\n\nNothing new to generate: every card and prop comes from the shared library.\n{note}\n\n"
                   "## Already available, no action\n\n" + "".join(f"- {r}\n" for r in reuse))
        return
    write_json(os.path.join(out_dir, "request.json"), {"entries": entries, "reuse": reuse})
    write_text(os.path.join(out_dir, "ASSETS_REQUEST.md"), render_md(title, entries, reuse, cmd))
    req = sum(1 for e in entries if not e.get("optional"))
    print(f"Wrote assets_src/v4/{folder}/ASSETS_REQUEST.md ({req} required, {len(entries) - req} optional).")


if __name__ == "__main__":
    main()
