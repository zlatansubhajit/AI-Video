// Optional painted panorama (from an environment sheet) on a far cylinder behind the hills.
import * as THREE from "three";
import { Mats, Piece, WorldCtx } from "./materials";

export const buildBackdrop = (mats: Mats, id: string, radius = 230, height = 100, arc?: [number, number]): Piece => {
  const root = new THREE.Group();
  const tex = mats.bank.get(id);
  if (!tex) return { root };
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(arc ? 1 : 3, 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false, alphaTest: 0.5, side: THREE.BackSide, fog: false });
  // the bottom fifth fades into the fog colour so the ground never meets a hard painted edge
  const uFog = { value: new THREE.Color("#ffffff") };
  mat.onBeforeCompile = (s) => {
    s.uniforms.uFog = uFog;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH = uv.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH; uniform vec3 uFog;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(uFog, diffuseColor.rgb, smoothstep(0.0, 0.22, vH));");
  };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64, 1, true, ...(arc ?? [0, Math.PI * 2])), mat);
  m.position.y = height / 2 - 4;
  root.add(m);
  const update = (ctx: WorldCtx) => {
    mat.color.setScalar(ctx.night ? 0.25 : 1);
    uFog.value.set(ctx.fog);
  };
  return { root, update };
};
