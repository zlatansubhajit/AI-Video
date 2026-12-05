// Broadleaf trees: a trunk, a cluster of soft foliage blobs, and leaf cards on the blob surfaces so the crown edge
// reads as leaves, not as balls.
import * as THREE from "three";
import { Mats, Piece, canvasTexture, instances, rng } from "./materials";

let cluster: THREE.MeshStandardMaterial | null = null;
/** a sprig of 9 small pointed leaves in light greys, no outline; instance colours give the greens */
const leafCluster = () => {
  if (!cluster) {
    const r = rng(77);
    const map = canvasTexture(256, 256, (g) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.28 + r() * 0.5, d = 30 + r() * 50;
        g.save();
        g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d);
        g.rotate(a + Math.PI / 2 + (r() - 0.5) * 0.6);
        g.fillStyle = ["#ffffff", "#e4e4e4", "#cacaca"][i % 3];
        g.beginPath();
        g.moveTo(0, -46); g.quadraticCurveTo(28, 0, 0, 46); g.quadraticCurveTo(-28, 0, 0, -46);
        g.fill();
        g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(-1.5, -40, 3, 80); // midrib
        g.restore();
      }
    });
    cluster = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.95, metalness: 0 });
  }
  return cluster;
};

/** entries: [x, z, height] */
export const buildTrees = (mats: Mats, list: [number, number, number][], seed = 9): Piece => {
  const root = new THREE.Group();
  const r = rng(seed);
  const trunks: Parameters<typeof instances>[2] = [];
  const leaves: Parameters<typeof instances>[2][] = [[], [], []];
  const cards: Parameters<typeof instances>[2] = [];
  const tint: THREE.Color[] = [];
  const n = new THREE.Vector3(), e = new THREE.Euler();
  for (const [x, z, h] of list) {
    trunks.push({ p: [x, h * 0.28, z], s: [h * 0.06, h * 0.56, h * 0.06] });
    for (let k = 0; k < 7; k++) {
      const a = r() * 6.28, d = r() * h * 0.25, s = h * (0.17 + r() * 0.1);
      const c: [number, number, number] = [x + Math.cos(a) * d, h * (0.55 + r() * 0.35), z + Math.sin(a) * d];
      leaves[k % 3].push({ p: c, r: [r() * 3, r() * 3, 0], s: [s, s * 0.9, s] });
      for (let i = 0; i < 36; i++) { // cards on the blob surface at random angles: at the rim they show their face and break the outline
        n.set(r() * 2 - 1, r() * 1.6 - 0.5, r() * 2 - 1).normalize();
        e.set(r() * 6.28, r() * 6.28, r() * 6.28);
        const ls = h * (0.15 + r() * 0.08);
        cards.push({ p: [c[0] + n.x * s, c[1] + n.y * s * 0.9, c[2] + n.z * s], r: [e.x, e.y, e.z], s: [ls, ls, ls] });
        tint.push(new THREE.Color(["#6aac3e", "#7cbd4a", "#5a9a38"][i % 3]));
      }
    }
  }
  root.add(instances(new THREE.CylinderGeometry(0.7, 1, 1, 7), mats.flat("#7a5334"), trunks));
  const ball = new THREE.IcosahedronGeometry(1, 2);
  ["#4f8f34", "#66a83c", "#3f7a2e"].forEach((c, i) => root.add(instances(ball, mats.flat(c, { roughness: 0.95 }), leaves[i])));
  const leafCards = instances(new THREE.PlaneGeometry(1, 1), leafCluster(), cards);
  tint.forEach((c, i) => leafCards.setColorAt(i, c));
  root.add(leafCards);
  return { root };
};
