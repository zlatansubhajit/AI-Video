// The casino's security feed: a CCTV recording of the plywood vault copy, painted per global frame (no video file,
// no state): the quiet vault, masked crew stuffing duffels, the bomb's blinking LED, the blast and the smoke.
// The episode sets FEED.cues (global frames, from word anchors) before the first render.
export const FEED = {
  /** crew: masked men appear; point: boss points at the bomb; bomb: its LED starts; blast: whiteout; smoke: screens go grey */
  cues: { crew: 99999, point: 99999, bomb: 99999, blast: 99999, smoke: 99999 },
  /** the other monitors show the same room from other corners; after the blast they go smoke-grey too */
  w: 384,
  h: 216,
};

/** orange flash 0..1 from the whole wall: whiteout 3f at the blast, then a 20f fade (lights the booth) */
export const blastFlash = (frame: number) => {
  const d = frame - FEED.cues.blast;
  return d < 0 ? 0 : d < 3 ? 1 : Math.max(0, 1 - (d - 3) / 20);
};
/** 0..1 how smoky the feed is: grows over 40f from the smoke cue and stays */
export const smokeAmount = (frame: number) => Math.min(1, Math.max(0, (frame - FEED.cues.smoke) / 40));

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const figure = (g: CanvasRenderingContext2D, x: number, y: number, s: number, lean: number, phone: boolean, tone: string) => {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  g.fillStyle = tone;
  g.fillRect(-9 * s, -34 * s, 18 * s, 34 * s); // torso
  g.fillRect(-8 * s, 0, 6 * s, 18 * s); // legs
  g.fillRect(2 * s, 0, 6 * s, 18 * s);
  g.beginPath();
  g.arc(0, -42 * s, 8 * s, 0, Math.PI * 2); // ski-mask head
  g.fill();
  g.fillStyle = "#c9d2c4";
  g.fillRect(-5 * s, -44 * s, 10 * s, 2.4 * s); // the eye slot
  if (phone) g.fillRect(6 * s, -46 * s, 3 * s, 8 * s);
  g.restore();
};

/** one CCTV picture. `cam` 0 = the main view (centre screen), 1-3 = other corners (static, just the room) */
export const paintFeed = (g: CanvasRenderingContext2D, frame: number, cam = 0) => {
  const { w, h } = FEED;
  const c = FEED.cues;
  const smoke = smokeAmount(frame);
  g.fillStyle = "#2c3430";
  g.fillRect(0, 0, w, h);
  // plywood back wall, bare floor (no logo: the clue), shelves of cash bricks
  g.fillStyle = "#3b4540";
  g.fillRect(0, 0, w, h * 0.62);
  g.fillStyle = "#222925";
  g.fillRect(0, h * 0.62, w, h * 0.38);
  const flip = cam % 2 ? -1 : 1;
  for (const side of [-1, 1]) {
    const x0 = side * flip < 0 ? 0 : w - 62;
    g.fillStyle = "#566058";
    g.fillRect(x0, 22, 62, h * 0.55);
    for (let r = 0; r < 5; r++) {
      g.fillStyle = r % 2 ? "#7c8a74" : "#6a7a62";
      g.fillRect(x0 + 4, 30 + r * 22, 54, 14);
    }
  }
  g.fillStyle = "#1c211e"; // the round door, painted plywood
  g.beginPath();
  g.arc(w / 2, h * 0.38, 46, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#4a554e";
  g.lineWidth = 4;
  g.stroke();

  if (cam === 0 && frame >= c.crew) {
    const t = frame - c.crew;
    const push = (n: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (frame - (c.crew + 8 + n * 22)) / 14)) * Math.PI));
    // two duffels, the bomb
    g.fillStyle = "#0b0d0c";
    g.beginPath();
    g.ellipse(w * 0.34, h * 0.8, 30, 10, 0, 0, Math.PI * 2);
    g.ellipse(w * 0.66, h * 0.82, 30, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#6c8a5a";
    g.fillRect(w * 0.34 - 18, h * 0.8 - 7, 36, 6);
    g.fillRect(w * 0.66 - 18, h * 0.82 - 7, 36, 6);
    figure(g, w * 0.5, h * 0.78, 1.5, 0, t < 120 || frame < c.point, "#0d0f0e"); // boss, phone at the ear
    if (frame >= c.point) {
      g.fillStyle = "#0d0f0e";
      g.fillRect(w * 0.5 + 12, h * 0.78 - 50, 26, 4); // arm out toward the bomb
    }
    figure(g, w * 0.24, h * 0.78, 1.45, 0.25 + push(0) * 0.35 + push(1) * 0.35 + push(2) * 0.35, false, "#101312");
    figure(g, w * 0.78, h * 0.8, 1.45, -0.1, false, "#101312");
    // bomb with its LED
    g.fillStyle = "#1a1d1b";
    g.fillRect(w * 0.5 - 14, h * 0.9 - 8, 28, 16);
    g.fillStyle = "#c9a23a";
    g.fillRect(w * 0.5 - 10, h * 0.9 - 6, 20, 3);
    if (frame >= c.bomb) {
      const on = Math.floor((frame - c.bomb) / 8) % 2 === 0;
      g.fillStyle = on ? "#ff2a1a" : "#3a0f0c";
      g.beginPath();
      g.arc(w * 0.5 + 8, h * 0.9 + 1, 3.5, 0, Math.PI * 2);
      g.fill();
      if (on) {
        const gl = g.createRadialGradient(w * 0.5 + 8, h * 0.9, 1, w * 0.5 + 8, h * 0.9, 26);
        gl.addColorStop(0, "rgba(255,40,20,0.5)");
        gl.addColorStop(1, "rgba(255,40,20,0)");
        g.fillStyle = gl;
        g.fillRect(w * 0.5 - 30, h * 0.9 - 30, 60, 60);
      }
    }
  }
  // smoke: soft grey puffs that grow from the bomb and fill the picture
  if (smoke > 0) {
    for (let i = 0; i < 14; i++) {
      const a = hash(i) * 6.28, d = hash(i + 40) * 150 * smoke;
      const r = (30 + hash(i + 9) * 50) * (0.4 + smoke);
      const x = w * 0.5 + Math.cos(a) * d, y = h * 0.8 - smoke * hash(i + 5) * 80 + Math.sin(a) * d * 0.3;
      const gr = g.createRadialGradient(x, y, 2, x, y, r);
      gr.addColorStop(0, `rgba(150,156,152,${0.55 * smoke})`);
      gr.addColorStop(1, "rgba(150,156,152,0)");
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.fillStyle = `rgba(138,144,140,${0.55 * smoke})`;
    g.fillRect(0, 0, w, h);
  }
  const flash = blastFlash(frame);
  if (flash > 0) {
    g.fillStyle = frame - c.blast < 3 ? "#ffffff" : `rgba(255,170,70,${flash})`;
    g.fillRect(0, 0, w, h);
  }
  // CCTV look: cool desaturated cast, rolling scan lines, noise, a red REC dot, a camera tag
  g.fillStyle = "rgba(30,60,70,0.18)";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(0,0,0,0.22)";
  for (let y = (frame * 1.5) % 4; y < h; y += 4) g.fillRect(0, y, w, 1.4);
  const roll = (frame * 2.2) % (h + 40) - 20;
  g.fillStyle = "rgba(200,230,230,0.06)";
  g.fillRect(0, roll, w, 18);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(210,220,215,${0.04 + hash(frame * 91 + i) * 0.1})`;
    g.fillRect(hash(frame * 13 + i * 3) * w, hash(frame * 7 + i * 5) * h, 2, 1);
  }
  if (Math.floor(frame / 15) % 2 === 0) {
    g.fillStyle = "#ff2a22";
    g.beginPath();
    g.arc(w - 22, 18, 5, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#d8e4de";
  g.font = "bold 13px monospace";
  g.fillText(`CAM ${cam + 4}`, 12, 22);
  g.fillText("REC", w - 56, 22);
};
