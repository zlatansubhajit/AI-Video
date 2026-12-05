// Casino after hours (locations casino_booth, casino_doors). Metres, a default camera looks toward -Z.
//   booth: closed surveillance office x -1.7..2.6, z -1.6..3.6 (monitor wall on x=-1.7, tinted glass at z=-1.6,
//   desk along x at z 0, leather chair BOOTH.chair); hall: red carpet z -1.6..-16.5, x -3.2..3.4, slot machines
//   along both walls, neon, chandeliers, staff door CASINO.staffDoor; front glass doors at z=-16 (the right leaf
//   swings out with state.gateOpen 0..1); night street beyond with the SWAT truck and the grey van.
// Background motion (global frame): slot tops chase, neon flickers, chandelier glow breathes, monitor scan lines
// roll, police lights alternate (state.police).
import * as THREE from "three";
import { Mats, Piece, WorldCtx, box, canvasTexture, rng, rod, shadowed } from "./materials";
import { BOOTH, CASINO } from "./anchors";
import { lightShaft } from "./Vfx";
import { FEED, blastFlash, paintFeed, smokeAmount } from "./Feed";

const L = -3.2, R = 3.4, HALL_END = -16.5, BOOTH_L = -1.7, BOOTH_R = 2.6, BOOTH_BACK = 3.6, CEIL = 4.4, BOOTH_CEIL = 3.0;

const carpet = () =>
  canvasTexture(256, 256, (g) => {
    g.fillStyle = "#7a1424";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#c9a23a";
    g.lineWidth = 3;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = 64 + i * 128, y = 64 + j * 128;
      g.beginPath();
      g.moveTo(x, y - 40);
      g.lineTo(x + 40, y);
      g.lineTo(x, y + 40);
      g.lineTo(x - 40, y);
      g.closePath();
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

const street = () =>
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

const emissive = (c: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });

export const buildCasino = (mats: Mats): Piece => {
  const root = new THREE.Group();
  const shell = new THREE.Group();
  const wall = mats.textured("tex_plaster_white", "#4a2e44");
  const dark = mats.flat("#201626");
  const cTex = carpet();
  cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping;
  cTex.repeat.set(5, 14);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R - L, BOOTH_BACK - HALL_END), new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((L + R) / 2, 0.001, (BOOTH_BACK + HALL_END) / 2);
  shell.add(floor);
  // the booth's own floor is a dark grey carpet
  box(shell, mats.flat("#2a2c36"), BOOTH_R - BOOTH_L, 0.02, BOOTH_BACK + 1.6, (BOOTH_L + BOOTH_R) / 2, 0.012, (BOOTH_BACK - 1.6) / 2);
  box(shell, mats.flat("#241a2a"), R - L, 0.1, BOOTH_BACK - HALL_END, (L + R) / 2, CEIL + 0.05, (BOOTH_BACK + HALL_END) / 2);
  // hall walls (left, right) and the booth block closing the hall's end at z=-1.6 outside the glass
  box(shell, wall, 0.2, CEIL, BOOTH_BACK - HALL_END, L - 0.1, CEIL / 2, (BOOTH_BACK + HALL_END) / 2, 2);
  box(shell, wall, 0.2, CEIL, BOOTH_BACK - HALL_END, R + 0.1, CEIL / 2, (BOOTH_BACK + HALL_END) / 2, 2);
  box(shell, wall, R - L, CEIL, 0.2, (L + R) / 2, CEIL / 2, BOOTH_BACK + 0.1, 2);
  // booth: left (monitor) wall, right wall, ceiling, glass wall
  box(shell, dark, 0.2, BOOTH_CEIL, BOOTH_BACK + 1.6, BOOTH_L - 0.1, BOOTH_CEIL / 2, (BOOTH_BACK - 1.6) / 2);
  box(shell, dark, 0.2, BOOTH_CEIL, BOOTH_BACK + 1.6, BOOTH_R + 0.1, BOOTH_CEIL / 2, (BOOTH_BACK - 1.6) / 2);
  box(shell, mats.flat("#2c2a34"), BOOTH_R - BOOTH_L, 0.1, BOOTH_BACK + 1.6, (BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL + 0.05, (BOOTH_BACK - 1.6) / 2);
  const frame = mats.flat("#15131a", { roughness: 0.5 });
  box(shell, frame, BOOTH_R - BOOTH_L, 0.12, 0.1, (BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL - 0.06, BOOTH.glassZ);
  box(shell, frame, BOOTH_R - BOOTH_L, 0.1, 0.12, (BOOTH_L + BOOTH_R) / 2, 0.05, BOOTH.glassZ);
  for (const x of [BOOTH_L, 0.45, BOOTH_R]) box(shell, frame, 0.08, BOOTH_CEIL, 0.1, x, BOOTH_CEIL / 2, BOOTH.glassZ);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(BOOTH_R - BOOTH_L, BOOTH_CEIL), new THREE.MeshBasicMaterial({ color: "#3a4a6a", transparent: true, opacity: 0.16, depthWrite: false }));
  glass.position.set((BOOTH_L + BOOTH_R) / 2, BOOTH_CEIL / 2, BOOTH.glassZ);
  shell.add(glass);
  shadowed(shell, false, true);
  root.add(shell);

  // desk, phone, chair
  const desk = new THREE.Group();
  const wood = mats.textured("tex_wood_planks", "#5a3622");
  box(desk, wood, 2.2, 0.06, 0.8, 0.2, BOOTH.deskY - 0.03, 0, 1.1);
  box(desk, wood, 0.06, BOOTH.deskY - 0.06, 0.74, -0.85, (BOOTH.deskY - 0.06) / 2, 0);
  box(desk, wood, 0.06, BOOTH.deskY - 0.06, 0.74, 1.25, (BOOTH.deskY - 0.06) / 2, 0);
  box(desk, wood, 2.2, 0.5, 0.04, 0.2, BOOTH.deskY - 0.3, -0.34);
  box(desk, mats.flat("#101012", { roughness: 0.4 }), 0.24, 0.07, 0.18, 0.05, BOOTH.deskY + 0.035, 0.1); // desk phone base
  const leather = mats.flat("#2a1810", { roughness: 0.55 });
  const [cx, , cz] = BOOTH.chair;
  box(desk, leather, 0.6, 0.12, 0.6, cx + 0.12, 0.42, cz);
  box(desk, leather, 0.1, 0.62, 0.6, cx + 0.38, 0.76, cz);
  box(desk, leather, 0.55, 0.06, 0.08, cx + 0.12, 0.66, cz - 0.3);
  box(desk, leather, 0.55, 0.06, 0.08, cx + 0.12, 0.66, cz + 0.3);
  rod(desk, mats.flat("#6a6a72", { roughness: 0.4 }), [cx + 0.12, 0, cz], [cx + 0.12, 0.38, cz], 0.03);
  shadowed(desk);
  root.add(desk);

  // monitor wall: 3 x 3 screens on x = BOOTH_L facing +x; the centre screen plays the feed
  const wallGroup = new THREE.Group();
  box(wallGroup, mats.flat("#0c0c10"), 0.08, 2.35, 4.0, BOOTH_L + 0.04, 1.6, BOOTH.screen[2]);
  const screens: { cam: number; tex: THREE.CanvasTexture; ctx2d: CanvasRenderingContext2D }[] = [];
  let k = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const cam = row === 1 && col === 1 ? 0 : (k++ % 3) + 1;
    const cv = document.createElement("canvas");
    cv.width = FEED.w;
    cv.height = FEED.h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.675), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    m.rotation.y = Math.PI / 2;
    m.position.set(BOOTH_L + 0.09, 0.88 + (2 - row) * 0.73, BOOTH.screen[2] + (col - 1) * 1.26 * -1);
    wallGroup.add(m);
    screens.push({ cam, tex, ctx2d: cv.getContext("2d")! });
  }
  root.add(wallGroup);
  const glow = new THREE.PointLight("#7aa8ff", 7, 6, 1.4);
  glow.position.set(BOOTH_L + 0.7, 1.7, BOOTH.screen[2]);
  root.add(glow);
  const desk_lamp = new THREE.PointLight("#ffc890", 3, 4, 1.6);
  desk_lamp.position.set(0.9, 1.7, 0.2);
  root.add(desk_lamp);

  // slot machines along both hall walls, tops chase
  const tops = [0, 1, 2, 3].map(() => emissive("#ffffff"));
  const topColors = ["#ff3b6b", "#ffc83a", "#47e0ff", "#9d5bff"];
  const casing = mats.flat("#2a1f4a", { roughness: 0.5 });
  const trim = mats.flat("#c9a23a", { roughness: 0.4 });
  const faceMat = emissive("#4a8cff", 0.7);
  const reelMat = emissive("#f2e8c8", 0.9);
  const slots = new THREE.Group();
  const placeSlot = (x: number, z: number, ry: number, i: number) => {
    const g = new THREE.Group();
    box(g, casing, 0.6, 1.5, 0.55, 0, 0.75, 0);
    box(g, trim, 0.66, 0.05, 0.6, 0, 1.52, 0);
    box(g, tops[i % 4], 0.5, 0.16, 0.3, 0, 1.64, 0.06);
    box(g, faceMat, 0.4, 0.3, 0.02, 0, 1.2, 0.28);
    box(g, reelMat, 0.34, 0.16, 0.025, 0, 0.98, 0.285);
    box(g, trim, 0.5, 0.06, 0.3, 0, 0.82, 0.3);
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    slots.add(g);
  };
  for (let i = 0, z = -2.8; z > -15.2; z -= 0.78, i++) {
    placeSlot(L + 0.4, z, Math.PI / 2, i);
    placeSlot(R - 0.4, z, -Math.PI / 2, i + 2);
  }
  root.add(slots);

  // neon signs on both hall walls, the staff-only steel door and its rope
  const signMats: THREE.MeshBasicMaterial[] = [];
  const neon = (text: string, color: string, glowC: string, x: number, y: number, z: number, ry: number, w: number) => {
    const m = new THREE.MeshBasicMaterial({ map: neonSign(text, color, glowC), toneMapped: false });
    signMats.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), m);
    p.position.set(x, y, z);
    p.rotation.y = ry;
    root.add(p);
    const l = new THREE.PointLight(glowC, 5, 5, 1.6);
    l.position.set(x + Math.sin(ry) * 0.6, y, z + Math.cos(ry) * 0.6);
    root.add(l);
  };
  neon("LUCKY 7", "#ff9ad6", "#ff3ba6", L + 0.12, 3.2, -6.5, Math.PI / 2, 2.4);
  neon("JACKPOT", "#ffe08a", "#ffb020", R - 0.12, 3.2, -11, -Math.PI / 2, 2.4);
  const [sx, , sz] = CASINO.staffDoor;
  const door = new THREE.Group();
  box(door, mats.flat("#74777e", { roughness: 0.45, metalness: 0.4 }), 0.1, 2.1, 1.0, 0, 1.05, 0);
  box(door, mats.flat("#4a4d54"), 0.14, 2.2, 0.08, 0, 1.1, 0.54);
  box(door, mats.flat("#4a4d54"), 0.14, 2.2, 0.08, 0, 1.1, -0.54);
  box(door, mats.flat("#4a4d54"), 0.14, 0.08, 1.16, 0, 2.2, 0);
  box(door, mats.flat("#2a2c30"), 0.06, 0.04, 0.2, 0.07, 1.0, 0.3);
  box(door, emissive("#ff4a3a", 1.2), 0.03, 0.1, 0.4, 0.07, 2.4, 0);
  door.position.set(L + 0.05, 0, sz);
  root.add(door);
  const gold = mats.flat("#c9a23a", { roughness: 0.35 });
  const ropeZ = [sz + 1.3, sz - 1.3];
  for (const z of ropeZ) {
    rod(root, gold, [L + 1.15, 0, z], [L + 1.15, 0.9, z], 0.03);
    box(root, gold, 0.2, 0.03, 0.2, L + 1.15, 0.015, z);
  }
  rod(root, mats.flat("#a01428"), [L + 1.15, 0.8, ropeZ[0]], [L + 1.15, 0.8, ropeZ[1]], 0.02);

  // chandeliers: brass ring with a cluster of warm bulbs, two real lights
  const chand = new THREE.Group();
  const bulb = emissive("#ffe2a8", 1.4);
  const chandLights: THREE.PointLight[] = [];
  [-5, -9.5, -14].forEach((z, i) => {
    const g = new THREE.Group();
    rod(g, gold, [0, CEIL, 0], [0, CEIL - 0.7, 0], 0.02);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 20), gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = CEIL - 0.7;
    g.add(ring);
    for (let a = 0; a < 8; a++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), bulb);
      b.position.set(Math.cos(a * 0.785) * 0.45, CEIL - 0.66, Math.sin(a * 0.785) * 0.45);
      g.add(b);
    }
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 8), mats.flat("#dfe8ff", { roughness: 0.2, transparent: true, opacity: 0.55 }));
    crystal.rotation.x = Math.PI;
    crystal.position.y = CEIL - 0.98;
    g.add(crystal);
    g.position.set(0.1, 0, z);
    chand.add(g);
    if (i < 2) {
      const l = new THREE.PointLight("#ffd9a0", 9, 9, 1.4);
      l.position.set(0.1, CEIL - 1.1, z);
      chand.add(l);
      chandLights.push(l);
    }
  });
  root.add(chand);

  // front glass doors at z = CASINO.doorZ: steel frame, a fixed left leaf and the right leaf on a hinge
  const dz = CASINO.doorZ;
  const steel = mats.flat("#8a8e96", { roughness: 0.35, metalness: 0.5 });
  const doorWall = new THREE.Group();
  box(doorWall, wall, 2.0, CEIL, 0.3, -2.3, CEIL / 2, dz, 2);
  box(doorWall, wall, 2.4, CEIL, 0.3, 2.2, CEIL / 2, dz, 2);
  box(doorWall, wall, 2.4, CEIL - 2.6, 0.3, 0, (CEIL + 2.6) / 2, dz, 2);
  box(doorWall, mats.flat("#e9c46a", { roughness: 0.3 }), 2.4, 0.06, 0.34, 0, 2.6, dz);
  for (const x of [-1.2, 0, 1.2]) box(doorWall, steel, 0.08, 2.6, 0.12, x, 1.3, dz);
  box(doorWall, steel, 2.4, 0.08, 0.12, 0, 2.58, dz);
  const glassMat = new THREE.MeshBasicMaterial({ color: "#56608a", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const leafL = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 2.5), glassMat);
  leafL.position.set(-0.6, 1.3, dz);
  doorWall.add(leafL);
  const hinge = new THREE.Group();
  hinge.position.set(1.2, 0, dz);
  const leafR = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 2.5), glassMat);
  leafR.position.set(-0.6, 1.3, 0);
  hinge.add(leafR);
  box(hinge, steel, 0.06, 2.5, 0.06, -1.17, 1.3, 0);
  box(hinge, steel, 1.2, 0.06, 0.06, -0.6, 0.03, 0);
  box(hinge, steel, 1.2, 0.06, 0.06, -0.6, 2.5, 0);
  box(hinge, mats.flat("#d8b24a", { roughness: 0.3 }), 0.5, 0.04, 0.06, -0.6, 1.05, 0.08); // the push bar
  doorWall.add(hinge);
  shadowed(doorWall, false, true);
  root.add(doorWall);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: neonSign("CASINO", "#ffd1f0", "#ff3ba6"), toneMapped: false }));
  sign.position.set(0, 3.4, dz + 0.2);
  root.add(sign);

  // the night street: pavement, road, the SWAT truck and the grey van, street lamps, city skyline
  const out = new THREE.Group();
  box(out, mats.flat("#2a2630"), 30, 0.1, 30, 0, -0.05, dz - 15 - 0.15);
  box(out, mats.flat("#14141a"), 30, 0.12, 8, 0, 0.0, dz - 7.5);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 22), new THREE.MeshBasicMaterial({ map: street(), toneMapped: false }));
  sky.position.set(0, 9, dz - 34);
  out.add(sky);
  const [tx, , tz] = CASINO.truck;
  box(out, mats.flat("#101216", { roughness: 0.5 }), 2.1, 1.7, 4.6, tx, 1.05, tz, 2);
  box(out, mats.flat("#1c2028"), 1.9, 0.7, 1.5, tx, 2.2, tz - 1.3);
  const barRed = emissive("#ff2a1a"), barBlue = emissive("#2a5aff");
  box(out, barRed, 0.7, 0.14, 0.18, tx - 0.4, 2.7, tz - 1.9);
  box(out, barBlue, 0.7, 0.14, 0.18, tx + 0.4, 2.7, tz - 1.9);
  const [vx, , vz] = CASINO.van;
  box(out, mats.flat("#6c7078", { roughness: 0.6 }), 2.0, 1.55, 4.8, vx, 1.0, vz, 2);
  box(out, mats.flat("#404852"), 1.8, 0.55, 1.2, vx, 1.95, vz + 1.6);
  for (const x of [-7, -2.5, 6.5]) {
    rod(out, mats.flat("#2a2a30"), [x, 0, dz - 5], [x, 4.6, dz - 5], 0.07);
    box(out, emissive("#ffd9a0", 1.2), 0.5, 0.12, 0.3, x + 0.2, 4.6, dz - 5);
    const lamp = new THREE.PointLight("#ffd9a0", 6, 12, 1.5);
    lamp.position.set(x + 0.2, 4.4, dz - 5);
    out.add(lamp);
  }
  root.add(out);
  const redL = new THREE.PointLight("#ff2a1a", 0, 18, 1.2);
  const blueL = new THREE.PointLight("#2a5aff", 0, 18, 1.2);
  redL.position.set(-2.2, 2.2, dz + 1.5);
  blueL.position.set(2.2, 2.2, dz + 1.5);
  root.add(redL, blueL);
  // one shaft: the street lamp's cold beam through the glass doors onto the red carpet
  root.add(lightShaft(new THREE.Vector3(1.0, 3.4, dz - 1.2), new THREE.Vector3(0.2, 0, dz + 2.8), 0.15, 1.1, "#8aa0ff", 0.22, 4));

  const update = (ctx: WorldCtx) => {
    const f = ctx.frame;
    topColors.forEach((c, i) => tops[i].color.set(c).multiplyScalar(((Math.floor(f / 5) + i) % 4 < 2 ? 1.5 : 0.25)));
    signMats.forEach((m, i) => m.color.setScalar(0.85 + 0.15 * Math.sin(f * 0.37 + i * 2) * (Math.sin(f * 0.11 + i) > 0.7 ? 1.6 : 0.4)));
    chandLights.forEach((l, i) => (l.intensity = 9 * (1 + 0.06 * Math.sin(f * 0.07 + i))));
    // screens: the feed on the centre screen and the other corners, redrawn on the global frame
    screens.forEach((s) => {
      paintFeed(s.ctx2d, f, s.cam);
      s.tex.needsUpdate = true;
    });
    const flash = blastFlash(f), smoke = smokeAmount(f);
    // monitor glow: cool blue, an orange flash at the blast, then cooler and dimmer with the grey screens
    glow.color.set("#7aa8ff").lerp(new THREE.Color("#ff9a3a"), flash).lerp(new THREE.Color("#9aa4a8"), smoke * (1 - flash));
    glow.intensity = (7 + flash * 36) * (1 - 0.45 * smoke) * (1 + 0.04 * Math.sin(f * 0.9));
    // police light pulse from the far doors, alternating every 10 frames
    const on = ctx.state.police ? 1 : 0;
    const red = Math.floor(f / 10) % 2 === 0;
    redL.intensity = on * (red ? 22 : 2);
    blueL.intensity = on * (red ? 2 : 22);
    barRed.color.set("#ff2a1a").multiplyScalar(on ? (red ? 1.6 : 0.2) : 0.3);
    barBlue.color.set("#2a5aff").multiplyScalar(on ? (red ? 0.2 : 1.8) : 0.3);
    hinge.rotation.y = -(ctx.state.gateOpen ?? 0) * 1.35;
  };
  return { root, update };
};
