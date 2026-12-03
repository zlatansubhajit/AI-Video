// Engine-side QA probes for scripts/v3/qa_stills.mjs (only run with inputProps.qa): raycasts against the location
// set to find actors hidden behind walls and a camera that sits inside or against a mesh. Logs `QA <json>` lines.
import * as THREE from "three";

export const qaLog = (o: Record<string, unknown>) => console.log("QA " + JSON.stringify(o));

const ray = new THREE.Raycaster();
const n = new THREE.Vector3();

const shown = (o: THREE.Object3D, root: THREE.Object3D) => {
  for (let p: THREE.Object3D | null = o; p && p !== root.parent; p = p.parent) if (!p.visible) return false;
  return true;
};

/** opaque, visible plain meshes of the set: walls, floors, battlements (not glow sprites, tufts or instanced cards) */
const solids = (root: THREE.Object3D) => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    const mat = m.material as THREE.Material;
    if (Array.isArray(mat) || mat.transparent || mat.alphaTest > 0 || !mat.visible) return;
    if (shown(m, root)) out.push(m);
  });
  return out;
};

const label = (o: THREE.Object3D) => {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.name) return p.name;
  const at = o.getWorldPosition(new THREE.Vector3());
  return `${(o as THREE.Mesh).geometry?.type ?? o.type}@${at.toArray().map((v) => v.toFixed(1)).join(",")}`;
};

/** the first set mesh between the camera and `to` (null when the line of sight is clear) */
export const occluderOf = (from: THREE.Vector3, to: THREE.Vector3, set: THREE.Object3D): string | null => {
  const d = to.distanceTo(from);
  ray.set(from, to.clone().sub(from).normalize());
  ray.near = 0.05;
  ray.far = d - 0.08;
  const hit = ray.intersectObjects(solids(set), false)[0];
  return hit ? label(hit.object) : null;
};

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((v) => new THREE.Vector3(...v));
/** metres: a camera nearer than this to a wall (sideways or up) is inside it for the viewer */
const NEAR = 0.3;

/** metres: a set mesh this near the lens, anywhere in the picture, fills a slab of the frame (the 0:28 roof clip) */
const NEAR_VIEW = 0.8;
const VIEW = [-0.9, 0, 0.9].flatMap((x) => [-0.9, 0, 0.9].map((y) => new THREE.Vector2(x, y)));

/** true when the camera is inside a closed mesh (most rays leave through back faces), against one, or has a set
 *  mesh right in front of the lens */
export const cameraInside = (camera: THREE.Camera, set: THREE.Object3D): { inside: boolean; mesh: string | null; dist?: number } => {
  const cam = camera.position;
  const list = solids(set);
  const sides = new Map<THREE.Material, THREE.Side>();
  for (const m of list) {
    const mat = m.material as THREE.Material;
    if (!sides.has(mat)) sides.set(mat, mat.side);
    mat.side = THREE.DoubleSide; // a ray from inside a box only meets its back faces
  }
  let back = 0, mesh: string | null = null, near = false;
  try {
    for (const dir of DIRS) {
      ray.set(cam, dir);
      ray.near = 0;
      ray.far = 60;
      const hit = ray.intersectObjects(list, false)[0];
      if (!hit?.face) continue;
      n.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
      if (n.dot(dir) > 0) {
        back++;
        mesh = label(hit.object);
      }
      // the ground under a low camera is not a clip
      if (dir.y >= 0 && hit.distance < NEAR) {
        near = true;
        mesh = label(hit.object);
      }
    }
    for (const p of VIEW) {
      ray.setFromCamera(p, camera);
      ray.near = 0;
      ray.far = NEAR_VIEW;
      const hit = ray.intersectObjects(list, false)[0];
      // a macro looking down at the ground (a bill on the cobbles) is not a clip
      if (hit?.face && n.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).y > 0.9 && hit.point.y < 0.1) continue;
      if (hit) return { inside: true, mesh: label(hit.object), dist: +hit.distance.toFixed(2) };
    }
  } finally {
    for (const [mat, s] of sides) mat.side = s;
  }
  return { inside: near || back >= 3, mesh };
};
