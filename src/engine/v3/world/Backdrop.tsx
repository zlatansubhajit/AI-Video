// Optional painted panorama (from an environment sheet) on a far cylinder behind the hills.
import * as THREE from "three";
import { Mats, Piece, WorldCtx } from "./materials";
import { untone } from "../../look/shade";

export const buildBackdrop = (mats: Mats, id: string, radius = 230, height = 100, arc?: [number, number]): Piece => {
  const root = new THREE.Group();
  const tex = mats.bank.get(id);
  if (!tex) return { root };
  root.name = "backdrop";
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(arc ? 1 : Math.max(1, Math.round((2 * Math.PI * radius) / (4 * height))), 1); // keep the 4:1 painting unstretched
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: false, alphaTest: 0.5, side: THREE.BackSide, fog: false });
  // the bottom fifth fades into the fog colour so the ground never meets a hard painted edge
  const uFog = { value: new THREE.Color("#ffffff") }, uHaze = { value: 0 };
  mat.onBeforeCompile = (s) => {
    s.uniforms.uFog = uFog;
    s.uniforms.uHaze = uHaze;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH = uv.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH; uniform vec3 uFog; uniform float uHaze;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(uFog, mix(diffuseColor.rgb, uFog, uHaze), smoothstep(0.0, 0.22, vH));");
  };
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64, 1, true, ...(arc ?? [0, Math.PI * 2])), mat);
  m.position.y = height / 2 - 4;
  root.add(m);
  const update = (ctx: WorldCtx) => {
    mat.color.setScalar(ctx.night ? 0.25 : 1);
    untone(ctx.fog, uFog.value); // the scene fog is untoned the same way (lights.ts)
    uHaze.value = ctx.haze;
  };
  return { root, update };
};
