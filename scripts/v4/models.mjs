#!/usr/bin/env node
// 3D models stay out of git. The library manifest (public/assets/v3/lib/manifest.json) lists each model with `src`,
// its path inside the user's model library; `sync` rebuilds the served, git-ignored GLBs in
// public/assets/v3/lib/models/ from there. docker-compose mounts the library (host env MODEL_LIB, default
// ../Temp/assets/models next to this repo) read-only at /modellib. How-to: faceless-video-v4/references/MODELS.md.
//
//   docker compose run --rm remotion node scripts/v4/models.mjs add <kit> <folder in the library> [license, default CC0]
//   docker compose run --rm remotion node scripts/v4/models.mjs sync [kit]   build missing or outdated models
//   docker compose run --rm remotion node scripts/v4/models.mjs check        list models whose source is missing
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const LIB = process.env.MODEL_LIB_IN ?? "/modellib";
const MAN = "public/assets/v3/lib/manifest.json";
const SERVED = "public/assets/v3/lib";
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const walk = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : /\.(glb|gltf)$/i.test(e.name) ? [path.join(d, e.name)] : []);
const models = (lib) => Object.entries(lib.assets).filter(([, a]) => a.kind === "model");
const mtime = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : -1);

function add(kit, dir, license = "CC0") {
  if (!/^[a-z0-9_]+$/.test(kit ?? "") || !dir) throw new Error("usage: add <kit: a-z0-9_> <folder inside MODEL_LIB> [license]");
  const txt = fs.readFileSync(MAN, "utf8"), nl = txt.includes("\r\n") ? "\r\n" : "\n", lib = JSON.parse(txt);
  let add = "", n = 0;
  for (const f of walk(path.join(LIB, dir))) {
    const name = slug(path.basename(f).replace(/\.[^.]+$/, ""));
    const id = `${kit}_${name}`, src = path.relative(LIB, f).split(path.sep).join("/");
    if (lib.assets[id]) {
      if (lib.assets[id].src !== src) console.warn(`skip ${src}: id ${id} already used by ${lib.assets[id].src ?? lib.assets[id].file}`);
      continue;
    }
    lib.assets[id] = { file: `models/${kit}/${name}.glb`, w: 0, h: 0, kind: "model", kit, license, src };
    add += "," + nl + "  " + JSON.stringify(id) + ": " + JSON.stringify(lib.assets[id], null, 1).replace(/\n/g, nl + "  ");
    n++;
  }
  // insert before the end of "assets" so the rest of the file (and its CRLF layout) stays byte-identical
  const j = txt.indexOf(nl + " }," + nl + ' "refSize"');
  if (j < 0) throw new Error("manifest layout changed: no end of assets");
  const next = txt.slice(0, j) + add + txt.slice(j);
  JSON.parse(next);
  fs.writeFileSync(MAN, next);
  console.log(`catalogued ${n} models of ${kit} from ${dir}; now run: node scripts/v4/models.mjs sync ${kit}`);
}

function check() {
  const lost = models(JSON.parse(fs.readFileSync(MAN, "utf8"))).filter(([, a]) => !a.src || !fs.existsSync(path.join(LIB, a.src)));
  for (const [id, a] of lost) console.log(`missing ${id}: ${a.src ? path.join(LIB, a.src) : "no src in manifest"}`);
  return lost;
}

function sync(kit) {
  if (!fs.existsSync(LIB) || !fs.readdirSync(LIB).length) throw new Error(`model library ${LIB} is empty: set MODEL_LIB on the host (faceless-video-v4/references/MODELS.md)`);
  const lost = new Set(check().map(([id]) => id));
  const todo = models(JSON.parse(fs.readFileSync(MAN, "utf8")))
    .filter(([id, a]) => (!kit || a.kit === kit) && !lost.has(id))
    .filter(([, a]) => mtime(path.join(SERVED, a.file)) < mtime(path.join(LIB, a.src)))
    .map(([, a]) => [a.src, `${SERVED}/${a.file}`]);
  console.log(`${todo.length} models to build${lost.size ? `, ${lost.size} skipped (source missing)` : ""}`);
  let fail = 0;
  for (const [src, out] of todo) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    // weld + dedup, textures capped at 1024 px, one self-contained .glb; no Draco/meshopt so the plain GLTFLoader reads it
    const r = spawnSync("npx", ["-y", "@gltf-transform/cli@4", "optimize", path.join(LIB, src), out, "--compress", "false",
      "--texture-compress", "false", "--texture-size", "1024", "--simplify", "false"], { encoding: "utf8" });
    if (r.status === 0) console.log(`ok ${out}`);
    else (fail++, console.log(`FAIL ${src}\n${r.stderr || r.stdout}`));
  }
  if (fail) (console.log(`${fail} failed`), process.exit(1));
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "add") add(...args);
else if (cmd === "sync") sync(args[0]);
else if (cmd === "check") process.exit(check().length ? 1 : 0);
else console.log("usage: node scripts/v4/models.mjs add <kit> <folder> [license] | sync [kit] | check");
