// glTF / GLB props from free kits (manifest kind "model", built by scripts/v4/models.mjs sync), loaded up front under
// delayRender. Their materials become plain matte MeshStandardMaterial, so Stage's twoTone() shades them like the
// rest of the set (flat lit / shade colours, no metal, no PBR sheen). A missing model (not synced) warns and places nothing.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { AssetSet } from "../cutout/types";

export type ModelBank = Map<string, THREE.Object3D>;

/** model ids each set places (episodeTextures loads them with the set's textures) */
export const SET_MODELS: Record<string, string[]> = {};

const matte = (m: THREE.Material) => {
  const s = m as THREE.MeshStandardMaterial;
  return new THREE.MeshStandardMaterial({
    name: s.name, color: s.color ?? new THREE.Color("#ffffff"), map: s.map ?? null, vertexColors: s.vertexColors,
    // kits draw leaves and fences with alpha: cut, never blend (blending sorts badly against cards)
    alphaTest: s.alphaTest || (s.transparent ? 0.5 : 0), side: s.side, roughness: 0.9, metalness: 0,
  });
};

export async function loadModels(set: AssetSet, ids: Iterable<string>): Promise<ModelBank> {
  const bank: ModelBank = new Map();
  const loader = new GLTFLoader();
  await Promise.all(
    [...new Set(ids)].map(async (id) => {
      const a = set.assets[id];
      if (a?.kind !== "model") return;
      const scene = await loader.loadAsync(a.url).then((g) => g.scene, () => null);
      if (!scene) return void console.warn(`model ${id} missing at ${a.url}: run node scripts/v4/models.mjs sync`);
      const done = new Map<THREE.Material, THREE.Material>(); // keep the kit's material sharing
      const conv = (m: THREE.Material) => done.get(m) ?? done.set(m, matte(m)).get(m)!;
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.material = Array.isArray(mesh.material) ? mesh.material.map(conv) : conv(mesh.material);
        mesh.castShadow = mesh.receiveShadow = true;
      });
      bank.set(id, scene);
    }),
  );
  return bank;
}

/** a copy of a kit model in the set (geometry and materials shared), like thuann-vn's put(kit, name, x, z, rot) */
export const put = (parent: THREE.Object3D, models: ModelBank, id: string, x: number, z: number, rotDeg = 0, scale = 1, y = 0) => {
  const src = models.get(id);
  const o = src ? src.clone() : new THREE.Group();
  o.position.set(x, y, z);
  o.rotation.y = (rotDeg * Math.PI) / 180;
  o.scale.setScalar(scale);
  parent.add(o);
  return o;
};
