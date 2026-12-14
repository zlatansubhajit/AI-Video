// Casino after hours (locations casino_booth, casino_doors, and casino_street from outside). Metres, a default
// camera looks toward -Z, +X is screen right.
//   Surveillance office (a closed enclosure): x -1.7..2.6, z -1.6..3.6, ceiling tiles at 3.0, a CRT monitor wall on
//   x=-1.7 (3 x 3, the centre screen at BOOTH.screen), a steel desk with drawers, the executive chair card behind
//   BOOTH.chair, a tinted glass window wall at z=-1.6 overlooking the hall.
//   Hall: red carpet, x -9..9, z -1.6..-13, three rows of slot machines (cards) facing the office, chandeliers,
//   neon arches, a grey steel STAFF ONLY door at CASINO.staffDoor on the far wall with a velvet rope, tall glass front
//   doors at z=-13 (the right leaf swings out with state.gateOpen 0..1), the night street beyond.
// Background motion (global frame): slot tops chase, neon flickers, chandeliers breathe, monitor scan lines roll,
// police lights alternate (state.police), the SWAT van drives in and out (state.swatVan frames).
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { BOOTH, CASINO } from "./anchors";
import { lightShaft } from "./Vfx";
import { FEED, blastFlash, paintFeed, smokeAmount } from "./Feed";

export const CASINO_CARDS = ["prop_exec_chair", "prop_slot_a", "prop_slot_b", "prop_swat_van", "prop_getaway_van"];

const L = -9, R = 9, FAR = CASINO.doorZ, BOOTH_L = -1.7, BOOTH_R = 2.6, BOOTH_BACK = 3.6, CEIL = 4.6, BOOTH_CEIL = 3.0;

const carpet = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#6e1224";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#c9a23a";
    g.lineWidth = 3;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = 64 + i * 128, y = 64 + j * 128;
      g.beginPath();
      g.moveTo(x, y - 40); g.lineTo(x + 40, y); g.lineTo(x, y + 40); g.lineTo(x - 40, y); g.closePath();
      g.stroke();
      g.fillStyle = "rgba(201,162,58,0.35)";
      g.fillRect(x - 3, y - 3, 6, 6);
    }
  });

const neonSign = (text: string, color: string, glow: string) =>
  canvasTexture(512, 128, (g) => {
    g.fillStyle = "#0a0610";
    g.fillRect(0, 0, 512, 128);
    g.font = "bold 78px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = glow;
    g.shadowBlur = 26;
    g.fillStyle = color;
    g.fillText(text, 256, 68);
    g.shadowBlur = 8;
    g.fillText(text, 256, 68);
  });

const skyline = () =>
  canvasTexture(1024, 256, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, "#0b1030");
    grd.addColorStop(1, "#2a2050");
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 256);
    const r = rng(21);
    for (let x = 0; x < 1024; x += 40 + r() * 40) {
      const w = 36 + r() * 60, h = 70 + r() * 150;
      g.fillStyle = r() > 0.5 ? "#12162e" : "#1a1c3c";
      g.fillRect(x, 256 - h, w, h);
      for (let wy = 256 - h + 8; wy < 250; wy += 12) for (let wx = x + 5; wx < x + w - 6; wx += 10) {
        if (r() < 0.4) {
          g.fillStyle = r() < 0.2 ? "#ff7ad0" : "#ffd88a";
          g.fillRect(wx, wy, 4, 6);
        }
      }
    }
  });

/** ceiling tiles: pale grid on dark grey */
const tiles = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#4a5160";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#2a2f3a";
    g.lineWidth = 4;
    g.strokeRect(0, 0, 256, 256);
    g.strokeRect(0, 0, 128, 128);
    g.strokeRect(128, 128, 128, 128);
    g.fillStyle = "rgba(255,255,255,0.05)";
    for (let i = 0; i < 80; i++) g.fillRect((i * 37) % 256, (i * 91) % 256, 3, 2);
  });

const emissive = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

/** a prop card of a given height in metres on a plane; returns the mesh (origin at its bottom centre) */
const cardPlane = (mats: Mats, id: string, h: number, basic = false) => {
  const rec = mats.set.assets[id];
  const tex = mats.bank.get(id);
  if (!rec || !tex) return null;
  const w = (h * rec.w) / rec.h;
  const mat = basic
    ? new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.92, 0.92), toneMapped: false })
    : new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.y = h / 2;
  m.castShadow = !basic;
  const g = new THREE.Group();
  g.add(m);
  return { g, w };
};

export const buildCasino = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const wall = mats.textured("tex_plaster_white", "#6a3a56");
  const panel = mats.flat("#3a1a30");
  const dark = mats.flat("#1c2230");
  const gold = mats.flat("#c9a23a", { roughness: 0.35 });
  const cTex = carpet();
  cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping;
  cTex.repeat.set(10, 7);
  const hallDepth = BOOTH_BACK - FAR;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R - L, hallDepth), new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.001, (BOOTH_BACK + FAR) / 2);
  shell.add(floor);
  // office floor: dark carpet
  box(shell, mats.flat("#242836"), BOOTH_R - BOOTH_L, 0.02, BOOTH_BACK + 1.6, (BOOTH_L + BOOTH_R) / 2, 0.012, (BOOTH_BACK - 1.6) / 2);
  // hall ceiling with coffers, walls with wainscot and a gold rail
  box(shell, mats.flat("#2a1a30"), R - L, 0.1, hallDepth, 0, CEIL + 0.05, (BOOTH_BACK + FAR) / 2);
  for (let x = -7.5; x <= 7.5; x += 3) for (let z = -3; z >= -11.5; z -= 3.2) box(shell, mats.flat("#3a2440"), 2.4, 0.08, 2.4, x, CEIL - 0.04, z);
  for (const s of [-1, 1]) {
    box(shell, wall, 0.2, CEIL, hallDepth, s * (R + 0.1), CEIL / 2, (BOOTH_BACK + FAR) / 2, 2);
    box(shell, panel, 0.06, 1.0, hallDepth - 1.6, s * (R - 0.03), 0.5, (BOOTH_BACK + FAR) / 2 - 0.8);
    box(shell, gold, 0.08, 0.06, hallDepth - 1.6, s * (R - 0.04), 1.02, (BOOTH_BACK + FAR) / 2 - 0.8);
  }
  box(shell, wall, R - L, CEIL, 0.2, 0, CEIL / 2, BOOTH_BACK + 0.1, 2);
  // the near wall of the hall (z = glass line), both sides of the office window
  for (const [x0, x1] of [[L, BOOTH_L], [BOOTH_R, R]]) {
    box(shell, wall, x1 - x0, CEIL, 0.2, (x0 + x1) / 2, CEIL / 2, BOOTH.glassZ - 0.1, 2);
    box(shell, panel, x1 - x0, 1.0, 0.06, (x0 + x1) / 2, 0.5, BOOTH.glassZ + 0.03);
  }
  // pilasters along the far wall
  for (const x of [-8, -6.8, 3.6, 7.2]) {
    box(shell, mats.flat("#5a2a48"), 0.6, CEIL, 0.3, x, CEIL / 2, FAR + 0.4);
    box(shell, gold, 0.7, 0.1, 0.4, x, 0.1, FAR + 0.4);
    box(shell, gold, 0.7, 0.1, 0.4, x, CEIL - 0.1, FAR + 0.4);
  }
  // office enclosure: side walls (left carries the monitors), right wall with a closed door, ceiling tiles, glass wall
  const tTex = tiles();
  tTex.wrapS = tTex.wrapT = THREE.RepeatWrapping;
  tTex.repeat.set(4, 6);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(BOOTH_R - BOOTH_L, BOOTH_BACK + 1.6), new THREE.MeshStandardMaterial({ map: tTex, roughness: 0.95 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set((BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL, (BOOTH_BACK - 1.6) / 2);
  shell.add(ceil);
  const oWall = mats.textured("tex_plaster_white", "#34425a");
  box(shell, oWall, 0.2, BOOTH_CEIL, BOOTH_BACK + 1.6, BOOTH_L - 0.1, BOOTH_CEIL / 2, (BOOTH_BACK - 1.6) / 2, 2);
  box(shell, oWall, 0.2, BOOTH_CEIL, BOOTH_BACK + 1.6, BOOTH_R + 0.1, BOOTH_CEIL / 2, (BOOTH_BACK - 1.6) / 2, 2);
  box(shell, oWall, BOOTH_R - BOOTH_L, BOOTH_CEIL, 0.2, (BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL / 2, BOOTH_BACK + 0.1, 2);
  box(shell, mats.flat("#1a2030"), 0.05, 0.12, BOOTH_BACK + 1.6, BOOTH_L + 0.02, 0.06, (BOOTH_BACK - 1.6) / 2); // skirting
  box(shell, mats.flat("#1a2030"), 0.05, 0.12, BOOTH_BACK + 1.6, BOOTH_R - 0.02, 0.06, (BOOTH_BACK - 1.6) / 2);
  box(shell, mats.flat("#15171c"), 0.06, 2.1, 0.9, BOOTH_R - 0.04, 1.05, 2.4); // the office door, closed
  box(shell, mats.flat("#9aa0aa", { metalness: 0.6, roughness: 0.3 }), 0.1, 0.04, 0.16, BOOTH_R - 0.08, 1.0, 2.0);
  const frame = mats.flat("#12141a", { roughness: 0.5 });
  box(shell, frame, BOOTH_R - BOOTH_L, 0.2, 0.18, (BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL - 0.1, BOOTH.glassZ);
  box(shell, frame, BOOTH_R - BOOTH_L, 0.14, 0.2, (BOOTH_L + BOOTH_R) / 2, 0.07, BOOTH.glassZ);
  for (const x of [BOOTH_L + 0.04, BOOTH_R - 0.04]) box(shell, frame, 0.12, BOOTH_CEIL, 0.16, x, BOOTH_CEIL / 2, BOOTH.glassZ);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(BOOTH_R - BOOTH_L, BOOTH_CEIL), new THREE.MeshBasicMaterial({ color: "#3a4a6a", transparent: true, opacity: 0.14, depthWrite: false }));
  glass.position.set((BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL / 2, BOOTH.glassZ);
  shell.add(glass);
  shadowed(shell, false, true);
  root.add(shell);

  // steel desk with drawers, a desk phone base; the executive chair card sits behind the sitter
  const desk = new THREE.Group();
  const wood = mats.textured("tex_wood_planks", "#4a2e20");
  const dy = BOOTH.deskY;
  box(desk, wood, 2.3, 0.07, 0.9, 0.2, dy - 0.035, 0, 1.1);
  box(desk, wood, 0.7, dy - 0.07, 0.8, 1.0, (dy - 0.07) / 2, 0, 1.1);
  box(desk, wood, 0.06, dy - 0.07, 0.8, -0.9, (dy - 0.07) / 2, 0);
  box(desk, wood, 2.3, 0.55, 0.05, 0.2, dy - 0.33, -0.37);
  for (let k = 0; k < 3; k++) {
    box(desk, mats.flat("#3a2216"), 0.6, 0.18, 0.02, 1.0, dy - 0.16 - k * 0.2, 0.41);
    box(desk, mats.flat("#9aa0aa", { metalness: 0.6, roughness: 0.3 }), 0.18, 0.025, 0.03, 1.0, dy - 0.12 - k * 0.2, 0.43);
  }
  box(desk, mats.flat("#14161a", { roughness: 0.4 }), 0.26, 0.08, 0.2, 0.05, dy + 0.04, 0.1);
  box(desk, mats.flat("#14161a", { roughness: 0.4 }), 0.2, 0.05, 0.07, 0.05, dy + 0.1, 0.02); // handset
  shadowed(desk);
  root.add(desk);
  const [cx, , cz] = BOOTH.chair;
  // 1.45 m tall: cushion at ~0.63 m, just over a seated rig's hip (0.95 HD), the back up behind his shoulders; the
  // card stands on his hip, so the cushion's back half is under him whether he leans back or forward
  const chair = cardPlane(mats, "prop_exec_chair", 1.45);
  const chairAt = new THREE.Vector3(cx + 0.02, 0, cz - 0.06);
  if (chair) {
    chair.g.position.copy(chairAt);
    root.add(chair.g);
  }

  // CRT-style monitor wall: 3 x 3 housings on x = BOOTH_L facing +x; the centre screen plays the feed
  const wallGroup = new THREE.Group();
  const sz = BOOTH.screen[2];
  box(wallGroup, mats.flat("#0a0c12"), 0.1, 2.5, 4.4, BOOTH_L + 0.05, 1.6, sz);
  const screens: { cam: number; tex: THREE.CanvasTexture; ctx2d: CanvasRenderingContext2D }[] = [];
  let k = 0;
  const bezel = mats.flat("#20242c", { roughness: 0.5 });
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const cam = row === 1 && col === 1 ? 0 : (k++ % 3) + 1;
    const cv = document.createElement("canvas");
    cv.width = FEED.w;
    cv.height = FEED.h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const y = 0.9 + (2 - row) * 0.78, z = sz - (col - 1) * 1.34;
    const hous = box(wallGroup, bezel, 0.3, 0.76, 1.3, BOOTH_L + 0.2, y, z);
    hous.scale.set(1, 1, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.675), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.rotation.y = Math.PI / 2;
    m.position.set(BOOTH_L + 0.355, y, z);
    wallGroup.add(m);
    screens.push({ cam, tex, ctx2d: cv.getContext("2d")! });
  }
  root.add(wallGroup);
  const glow = new THREE.PointLight("#7aa8ff", 7, 7, 1.4);
  glow.position.set(BOOTH_L + 0.9, 1.7, sz);
  root.add(glow);
  const deskLamp = new THREE.PointLight("#ffc890", 3, 4, 1.6);
  deskLamp.position.set(0.9, 1.9, 0.2);
  root.add(deskLamp);

  // slot machines: three rows of cards facing the office, stools, tops chase
  const tops = [0, 1, 2, 3].map(() => emissive("#ffffff"));
  const topColors = ["#ff3b6b", "#ffc83a", "#47e0ff", "#9d5bff"];
  const body = mats.flat("#2a1f4a", { roughness: 0.5 });
  const stool = mats.flat("#7a1428", { roughness: 0.6 });
  const chrome = mats.flat("#9aa0aa", { metalness: 0.6, roughness: 0.3 });
  const slots = new THREE.Group();
  let n = 0;
  // four banks flank a clear centre aisle (x -2.6..2.6) that leads from the glass doors to the office window
  for (const [x, ry, z0, z1] of [[-3.4, Math.PI / 2, -3.4, -9.4], [3.4, -Math.PI / 2, -3.4, -9.4], [-6.6, Math.PI / 2, -3.4, -11.3], [6.6, -Math.PI / 2, -3.4, -11.3]] as [number, number, number, number][]) {
    for (let z = z0; z >= z1; z -= 0.95, n++) {
      const g = new THREE.Group();
      const c = cardPlane(mats, n % 2 ? "prop_slot_b" : "prop_slot_a", 1.85, true);
      if (c) {
        c.g.position.z = 0.27;
        g.add(c.g);
        c.g.scale.setScalar(c.w > 0.95 ? 0.95 / c.w : 1);
      }
      box(g, body, 0.5, 1.7, 0.5, 0, 0.85, 0);
      box(g, tops[n % 4], 0.46, 0.1, 0.12, 0, 1.78, 0.3); // chasing top lamp
      rod(g, chrome, [0, 0, 0.85], [0, 0.45, 0.85], 0.03);
      box(g, stool, 0.34, 0.08, 0.34, 0, 0.47, 0.85);
      box(g, chrome, 0.3, 0.02, 0.3, 0, 0.0, 0.85);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      slots.add(g);
    }
  }
  root.add(slots);

  // neon arches on the far wall and signs on the side walls
  const signMats: THREE.MeshBasicMaterial[] = [];
  const neon = (text: string, color: string, glowC: string, x: number, y: number, z: number, ry: number, w: number) => {
    const m = new THREE.MeshBasicMaterial({ map: neonSign(text, color, glowC), toneMapped: false });
    signMats.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), m);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    root.add(p);
    const l = new THREE.PointLight(glowC, 6, 6, 1.6);
    l.position.set(x + Math.sin(ry) * 0.7, y, z + Math.cos(ry) * 0.7);
    root.add(l);
  };
  neon("LUCKY 7", "#ff9ad6", "#ff3ba6", -5.4, 3.4, FAR + 0.56, 0, 2.8);
  neon("JACKPOT", "#ffe08a", "#ffb020", 5.4, 3.4, FAR + 0.56, 0, 2.8);
  neon("HIGH ROLLERS", "#9ae0ff", "#3ba6ff", L + 0.12, 3.4, -7, Math.PI / 2, 3.2);
  neon("WINNERS", "#ffe08a", "#ffb020", R - 0.12, 3.4, -7, -Math.PI / 2, 3.0);

  // the staff-only steel door on the far wall, a lit sign and a velvet rope
  const [sx, , sz2] = CASINO.staffDoor;
  const sd = new THREE.Group();
  const steelDoor = mats.flat("#7a7d86", { roughness: 0.45, metalness: 0.4 });
  const trim = mats.flat("#3a3d44");
  box(sd, steelDoor, 1.1, 2.15, 0.1, 0, 1.075, 0);
  box(sd, trim, 0.1, 2.3, 0.18, -0.6, 1.15, 0);
  box(sd, trim, 0.1, 2.3, 0.18, 0.6, 1.15, 0);
  box(sd, trim, 1.3, 0.1, 0.18, 0, 2.3, 0);
  box(sd, mats.flat("#2a2c30"), 0.2, 0.06, 0.06, 0.4, 1.0, 0.08);
  box(sd, mats.flat("#1a1c20"), 0.18, 0.12, 0.04, -0.3, 1.5, 0.07); // keypad
  const sdSign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: neonSign("STAFF ONLY", "#ffd8d0", "#ff4a3a"), toneMapped: false }));
  sdSign.position.set(0, 2.55, 0.1);
  sd.add(sdSign);
  sd.position.set(sx, 0, sz2 + 0.1);
  root.add(sd);
  for (const x of [sx - 1.0, sx + 1.0]) {
    rod(root, gold, [x, 0, sz2 + 1.4], [x, 0.9, sz2 + 1.4], 0.03);
    box(root, gold, 0.22, 0.03, 0.22, x, 0.015, sz2 + 1.4);
  }
  rod(root, mats.flat("#a01428"), [sx - 1.0, 0.8, sz2 + 1.4], [sx + 1.0, 0.8, sz2 + 1.4], 0.02);

  // chandeliers
  const chand = new THREE.Group();
  const bulb = emissive("#ffe2a8", 1.4);
  const chandLights: THREE.PointLight[] = [];
  [[-4, -5], [4, -5], [-4, -10], [4, -10]].forEach(([x, z], i) => {
    const g = new THREE.Group();
    rod(g, gold, [0, CEIL, 0], [0, CEIL - 0.7, 0], 0.02);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 20), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = CEIL - 0.7;
    g.add(ring);
    for (let a = 0; a < 8; a++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), bulb);
      b.position.set(Math.cos(a * 0.785) * 0.5, CEIL - 0.66, Math.sin(a * 0.785) * 0.5);
      g.add(b);
    }
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 8), mats.flat("#dfe8ff", { roughness: 0.2, transparent: true, opacity: 0.55 }));
    crystal.rotation.x = Math.PI;
    crystal.position.y = CEIL - 1.0;
    g.add(crystal);
    g.position.set(x, 0, z);
    chand.add(g);
    if (i < 3) {
      const l = new THREE.PointLight("#ffd9a0", 8, 10, 1.4);
      l.position.set(x, CEIL - 1.2, z);
      chand.add(l);
      chandLights.push(l);
    }
  });
  root.add(chand);

  // front glass doors on the far wall: a steel frame, a fixed left leaf and the right leaf on a hinge, side lights
  const dz = FAR;
  const steel = mats.flat("#8a8e96", { roughness: 0.35, metalness: 0.5 });
  const doorWall = new THREE.Group();
  const lintel = CEIL - 2.8;
  box(doorWall, wall, 6.4, CEIL, 0.3, -5.8, CEIL / 2, dz, 2);
  box(doorWall, wall, 6.4, CEIL, 0.3, 5.8, CEIL / 2, dz, 2);
  box(doorWall, wall, 5.2, lintel, 0.3, 0, 2.8 + lintel / 2, dz, 2);
  box(doorWall, gold, 5.2, 0.08, 0.36, 0, 2.8, dz);
  for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) box(doorWall, steel, 0.1, 2.8, 0.14, x, 1.4, dz);
  box(doorWall, steel, 5.2, 0.1, 0.14, 0, 2.75, dz);
  box(doorWall, steel, 5.2, 0.1, 0.14, 0, 0.05, dz);
  const glassMat = new THREE.MeshBasicMaterial({ color: "#56608a", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  for (const x of [-1.95, -0.65, 1.95]) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.7), glassMat);
    gl.position.set(x, 1.4, dz);
    doorWall.add(gl);
  }
  const hinge = new THREE.Group();
  hinge.position.set(1.3, 0, dz);
  const leafR = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.65), glassMat);
  leafR.position.set(-0.64, 1.38, 0);
  hinge.add(leafR);
  box(hinge, steel, 0.08, 2.7, 0.08, -1.28, 1.38, 0);
  box(hinge, steel, 0.08, 2.7, 0.08, 0.0, 1.38, 0);
  box(hinge, steel, 1.3, 0.08, 0.08, -0.64, 0.04, 0);
  box(hinge, steel, 1.3, 0.08, 0.08, -0.64, 2.7, 0);
  box(hinge, mats.flat("#d8b24a", { roughness: 0.3 }), 0.55, 0.05, 0.07, -0.64, 1.05, 0.1); // the push bar
  rod(hinge, mats.flat("#d8b24a", { roughness: 0.3 }), [-1.1, 1.0, 0.1], [-1.1, 1.14, 0.1], 0.02);
  doorWall.add(hinge);
  box(doorWall, mats.flat("#1a1a22"), 4.4, 0.04, 0.9, 0, 0.02, dz + 0.5); // door mat
  shadowed(doorWall, false, true);
  root.add(doorWall);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshBasicMaterial({ map: neonSign("CASINO", "#ffd1f0", "#ff3ba6"), toneMapped: false }));
  sign.position.set(0, 3.5, dz + 0.2);
  root.add(sign);
  const signOut = sign.clone();
  signOut.position.set(0, 3.5, dz - 0.2);
  signOut.rotation.y = Math.PI;
  root.add(signOut);

  // the street: pavement, road, facade of the casino with an awning and lit windows, skyline, lamps, parked cards
  const out = new THREE.Group();
  box(out, mats.flat("#2a2630"), 60, 0.1, 5, 0, -0.05, dz - 2.5);
  box(out, mats.flat("#14141a"), 60, 0.12, 9, 0, 0.0, dz - 9.5);
  for (let x = -24; x <= 24; x += 4) box(out, mats.flat("#d8d0a0"), 1.6, 0.13, 0.12, x, 0.0, dz - 9.5);
  box(out, mats.flat("#2a2630"), 60, 0.1, 5, 0, -0.05, dz - 16.5);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 26), new THREE.MeshBasicMaterial({ map: skyline(), toneMapped: false }));
  sky.position.set(0, 11, dz - 32);
  out.add(sky);
  box(out, mats.flat("#4a2a44"), 14, 0.35, 2.4, 0, 3.1, dz - 1.1); // awning
  box(out, wall, 24, 4.4, 0.4, 0, 5.8, dz); // facade above the doors
  for (let x = -10; x <= 10; x += 2.5) box(out, emissive("#ffe2a8", 0.8), 1.2, 1.1, 0.05, x, 5.4, dz - 0.22);
  for (const x of [-12, -2.6, 8.5]) {
    rod(out, mats.flat("#2a2a30"), [x, 0, dz - 4], [x, 4.8, dz - 4], 0.07);
    box(out, emissive("#ffd9a0", 1.2), 0.5, 0.12, 0.3, x + 0.2, 4.8, dz - 4);
    const lamp = new THREE.PointLight("#ffd9a0", 7, 14, 1.5);
    lamp.position.set(x + 0.2, 4.6, dz - 4);
    out.add(lamp);
  }
  root.add(out);
  // street cards: the parked grey van, and the SWAT van that drives in and out (state.swatVan = [arrive, leave])
  const parked = cardPlane(mats, "prop_getaway_van", 1.9);
  if (parked) {
    parked.g.position.set(-7.5, 0, dz - 6.4);
    root.add(parked.g);
  }
  const swat = cardPlane(mats, "prop_swat_van", 2.1);
  if (swat) {
    swat.g.visible = false;
    root.add(swat.g);
  }
  const redL = new THREE.PointLight("#ff2a1a", 0, 20, 1.2);
  const blueL = new THREE.PointLight("#2a5aff", 0, 20, 1.2);
  redL.position.set(-3, 2.4, dz - 1.5);
  blueL.position.set(3, 2.4, dz - 1.5);
  root.add(redL, blueL);
  root.add(lightShaft(new THREE.Vector3(1.0, 3.8, dz - 1.2), new THREE.Vector3(0.2, 0, dz + 3.2), 0.15, 1.2, "#8aa0ff", 0.2, 4));

  const faceCamera = (o: THREE.Object3D, cam: THREE.Camera) => {
    o.rotation.y = Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z);
  };
  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    topColors.forEach((c, i) => tops[i].color.set(c).multiplyScalar((Math.floor(f / 5) + i) % 4 < 2 ? 1.5 : 0.25));
    signMats.forEach((m, i) => m.color.setScalar(0.85 + 0.15 * Math.sin(f * 0.37 + i * 2) * (Math.sin(f * 0.11 + i) > 0.7 ? 1.6 : 0.4)));
    chandLights.forEach((l, i) => (l.intensity = 8 * (1 + 0.06 * Math.sin(f * 0.07 + i))));
    screens.forEach((s) => {
      paintFeed(s.ctx2d, f, s.cam);
      s.tex.needsUpdate = true;
    });
    const flash = blastFlash(f), smoke = smokeAmount(f);
    glow.color.set("#7aa8ff").lerp(new THREE.Color("#ff9a3a"), flash).lerp(new THREE.Color("#9aa4a8"), smoke * (1 - flash));
    glow.intensity = (7 + flash * 36) * (1 - 0.45 * smoke) * (1 + 0.04 * Math.sin(f * 0.9));
    const on = ctx.state.police ? 1 : 0;
    const red = Math.floor(f / 10) % 2 === 0;
    redL.intensity = on * (red ? 22 : 2);
    blueL.intensity = on * (red ? 2 : 22);
    hinge.rotation.y = -(ctx.state.gateOpen ?? 0) * 1.35;
    if (chair) {
      // a seated rig is drawn 0.45 m nearer the lens (Cutout2D SEAT_BIAS): draw the chair the same way, just behind
      // him and scaled about the lens, so it keeps its picture but never slides out from under him as the camera moves
      const cam = ctx.camera.position, d = cam.distanceTo(chairAt);
      const k = d > 1 ? (d - 0.36) / d : 1;
      chair.g.position.lerpVectors(cam, chairAt, k);
      chair.g.scale.setScalar(k);
      chair.g.rotation.y = Math.atan2(cam.x - chairAt.x, cam.z - chairAt.z);
    }
    if (parked) faceCamera(parked.g, ctx.camera);
    // SWAT van: rolls in from the right, brakes by the kerb in front of the doors, and drives off to the left
    if (swat) {
      const [a0, b0] = ctx.state.swatVan ?? [0, 0];
      const live = b0 > a0 && f >= a0 - 2 && f <= b0 + 40;
      swat.g.visible = live;
      if (live) {
        const kerbX = -1.8, farX = 24;
        const arrive = Math.min(1, Math.max(0, (f - a0) / 30));
        const leave = Math.min(1, Math.max(0, (f - b0) / 40));
        const x = f < b0 ? kerbX + (farX - kerbX) * (1 - arrive) ** 2 : kerbX - 26 * leave * leave;
        swat.g.position.set(x, 0, dz - 5.8);
        faceCamera(swat.g, ctx.camera);
      }
    }
  };
  return { root, update };
};
