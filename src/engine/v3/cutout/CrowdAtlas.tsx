// Far crowd: one InstancedMesh sampling the baked sprite atlas. Billboards are turned towards the camera on
// the CPU each frame (so shadows use the same orientation); the cell is picked per instance.
import * as THREE from "three";
import { staticFile } from "remotion";
import layout from "./crowdLayout.json";
import { hash } from "./poses";

export type CrowdActionName = keyof typeof layout.actions;

export type CrowdMember = {
  x: number;
  z: number;
  /** row hint; wraps around the number of outfits in the atlas */
  outfit: number;
  action: CrowdActionName;
  phase: number;
  facing: 1 | -1;
  /** global frame from which the member is present */
  from?: number;
  until?: number;
  /** atlas outfit by id (wins over `outfit`) */
  outfitName?: string;
  /** m per frame from `from` (marching), and the frame it turns and flees instead */
  vel?: [number, number];
  turn?: { at: number; vel: [number, number] };
};

export type CrowdAtlasData = { texture: THREE.Texture; outfits: string[] };

export const loadCrowdAtlas = async (): Promise<CrowdAtlasData | null> => {
  for (const dir of ["lib", "_placeholder"]) {
    try {
      const r = await fetch(staticFile(`assets/v3/${dir}/crowd_atlas.json`));
      if (!r.ok) continue;
      const meta = (await r.json()) as { outfits: string[] };
      const texture = await new THREE.TextureLoader().loadAsync(staticFile(`assets/v3/${dir}/crowd_atlas.png`));
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      return { texture, outfits: meta.outfits };
    } catch {
      continue;
    }
  }
  return null;
};

const patch = (shader: { uniforms: Record<string, unknown>; vertexShader: string }, rows: number) => {
  shader.uniforms.uGrid = { value: new THREE.Vector2(layout.cols, rows) };
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec2 aCell; uniform vec2 uGrid;")
    .replace("#include <uv_vertex>", "#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = vec2((uv.x + aCell.x) / uGrid.x, 1.0 - (aCell.y + 1.0 - uv.y) / uGrid.y);\n#endif");
};

/** metres travelled by frame: marching from `from`, then fleeing after the turn */
const travel = (c: CrowdMember, frame: number): [number, number] => {
  let x = 0, z = 0;
  if (c.vel) {
    const d = Math.max(0, Math.min(frame, c.turn?.at ?? Infinity) - (c.from ?? 0));
    x += c.vel[0] * d;
    z += c.vel[1] * d;
  }
  if (c.turn && frame > c.turn.at) {
    x += c.turn.vel[0] * (frame - c.turn.at);
    z += c.turn.vel[1] * (frame - c.turn.at);
  }
  return [x, z];
};

export class CrowdField {
  readonly mesh: THREE.InstancedMesh;
  private cell: THREE.InstancedBufferAttribute;
  private material: THREE.MeshBasicMaterial;

  constructor(private atlas: CrowdAtlasData, private members: CrowdMember[]) {
    const [w, h] = layout.cellWorld;
    const geo = new THREE.PlaneGeometry(w, h);
    geo.translate((0.5 - layout.pivot[0]) * w, (0.5 - layout.pivot[1]) * h, 0);
    this.cell = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, members.length) * 2), 2);
    this.cell.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aCell", this.cell);
    const rows = atlas.outfits.length;
    this.material = new THREE.MeshBasicMaterial({ map: atlas.texture, alphaTest: 0.5, side: THREE.DoubleSide });
    this.material.onBeforeCompile = (s) => patch(s, rows);
    this.material.customProgramCacheKey = () => "crowd" + rows;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas.texture, alphaTest: 0.5, side: THREE.DoubleSide });
    depth.onBeforeCompile = (s) => patch(s, rows);
    depth.customProgramCacheKey = () => "crowdDepth" + rows;
    this.mesh = new THREE.InstancedMesh(geo, this.material, Math.max(1, members.length));
    this.mesh.customDepthMaterial = depth;
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
  }

  update(frame: number, camera: THREE.Camera, tint: [number, number, number]) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    let n = 0;
    for (const c of this.members) {
      if ((c.from ?? 0) > frame || (c.until ?? Infinity) <= frame) continue;
      const fled = !!c.turn && frame >= c.turn.at;
      const a = layout.actions[fled ? "flee" : c.action];
      const local = (((frame + c.phase) % a.period) + a.period) % a.period;
      const col = a.start + Math.min(a.count - 1, Math.floor((local * a.count) / a.period));
      const named = c.outfitName ? this.atlas.outfits.indexOf(c.outfitName) : -1;
      const row = named >= 0 ? named : Math.floor(c.outfit) % this.atlas.outfits.length;
      const [mx, mz] = travel(c, frame);
      pos.set(c.x + mx, 0, c.z + mz);
      q.setFromAxisAngle(up, Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z));
      const s = 0.95 + 0.1 * hash(c.x, c.z);
      scale.set((fled ? -c.facing : c.facing) * s, s, s);
      m.compose(pos, q, scale);
      this.mesh.setMatrixAt(n, m);
      this.cell.setXY(n, col, row);
      n++;
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.cell.needsUpdate = true;
    this.material.color.setRGB(tint[0], tint[1], tint[2]);
  }
}
