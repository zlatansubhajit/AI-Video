// Shared by the scripts: the settings file of a video, its chapters and their file names. Run everything from the repo root.
import fs from "node:fs";

export const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
/** `base` = folder in src/episodes that holds explainer.json and the story */
export const settings = (base) => {
  const file = `src/episodes/${base}/explainer.json`;
  if (!base || !fs.existsSync(file)) throw new Error(`no ${file}: copy crayon-explainer/templates/explainer.json there first`);
  return json(file);
};
export const chapter = (cfg, n) => `${cfg.prefix}_ch${String(n).padStart(2, "0")}`;
export const chapters = (cfg) => fs.readdirSync("src/episodes").filter((d) => new RegExp(`^${cfg.prefix}_ch\\d\\d$`).test(d)).map((d) => Number(d.slice(-2)));
export const frames = (slug) => json(`public/audio/${slug}_timeline.json`).total_frames;
