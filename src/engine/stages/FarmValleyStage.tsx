import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { addPaintDetail, applyToonPipeline } from "../toon/applyToonPipeline";

export type TimeOfDay = "day" | "golden" | "overcast" | "night";

export interface FarmWorldState {
  /** Number of dug-up holes and dirt mounds scattered across the field (0..60). */
  holesCount?: number;
  /** Growth progress for cornstalks, sunflowers, and pumpkins (0..1). */
  cropHeight?: number;
  /** Lighting and sky palette preset. */
  timeOfDay?: TimeOfDay;
  /** Multi-line text painted onto the foreground wooden signpost. */
  signText?: string;
  /** Toggles warm emissive farmhouse windows and porch lantern light. */
  lanternOn?: boolean;
  /** Windmill rotor angular velocity in radians per second. */
  windmillSpeed?: number;
  /** Controls dry cracked soil appearance when untouched (0..1). */
  soilCrackIntensity?: number;
  /** Deterministic seed for hole placement, crops, and terrain variation. */
  seed?: number;
}

export interface FarmValleyStageProps {
  /** Story-driven world state mutations (driven by episode shot manifest). */
  state?: FarmWorldState;
  /** Draft mode lowers shadow resolution (1024 vs 2048) for fast 540p renders. */
  draft?: boolean;
  /**
   * When true, renders stylized procedural stand-ins (run through applyToonPipeline)
   * instead of loading external .glb assets from public/assets/models/farm/.
   * Set to false once your .glb pack is in place.
   */
  useProceduralFallback?: boolean;
  /** Optional scene children such as Character3D, InstancedCrowd, and DeterministicVFX. */
  children?: React.ReactNode;
}

export const FARM_MODEL_PATHS = {
  farmhouse: "assets/models/farm/farmhouse.glb",
  barn: "assets/models/farm/barn.glb",
  windmill: "assets/models/farm/windmill.glb",
  silo: "assets/models/farm/silo.glb",
  tree: "assets/models/farm/tree_stylized.glb",
  fence: "assets/models/farm/fence.glb",
  chickenCoop: "assets/models/farm/chicken_coop.glb",
} as const;

/** World-space anchors shared with episode compositions. */
export const FARM_ANCHORS = {
  sign: [0.05, 0, 1.2] as [number, number, number],
  porchSeat: [-4.312, 0.28, -8.084] as [number, number, number],
  porchTarget: [-4.312, 0.95, -8.084] as [number, number, number],
  fieldCenter: [0, 0.6, 0.2] as [number, number, number],
};

/**
 * Call once in Root.tsx (when useProceduralFallback is false) to warm the GLTF cache
 * before Remotion starts rendering frames.
 */
export function preloadFarmValleyAssets(): void {
  Object.values(FARM_MODEL_PATHS).forEach((relPath) => {
    useGLTF.preload(staticFile(relPath));
  });
}

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG (Never use Math.random() inside Remotion scenes)
// ---------------------------------------------------------------------------
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Lighting & Sky Presets (Aligned with faceless-video-v2 look targets)
// ---------------------------------------------------------------------------
interface LightPreset {
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  /** cool back/rim light that separates characters from the background */
  rimColor: string;
  rimIntensity: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  /** PCF soft-shadow blur radius */
  shadowRadius: number;
}

// Re-lit for the reference look (STYLE_BIBLE "Picture"): bright saturated key,
// cool blue/violet shadow fill from the sky hemisphere, a cool rim from behind,
// and a night that stays readable (deep blue, not black). Values are tuned for
// the PostChain (PBR-Neutral tone map + per-light grade), not for ACES.
// Physically-based light units: lit albedo ~= albedo * (sun + hemi) / PI.
const LIGHT_PRESETS: Record<TimeOfDay, LightPreset> = {
  day: {
    sunPos: [14, 22, 16],
    sunColor: "#fff0d6",
    sunIntensity: 3.1,
    hemiSky: "#a9c9f4",
    hemiGround: "#9c8a6c",
    hemiIntensity: 1.35,
    rimColor: "#cfe2ff",
    rimIntensity: 0.9,
    skyTop: "#2f7fe6",
    skyHorizon: "#bfe0ff",
    fogColor: "#c4e1fb",
    fogNear: 34,
    fogFar: 110,
    shadowRadius: 3,
  },
  golden: {
    // Keep sun elevation >= 20 deg so cast shadows do not blanket the whole terrain
    sunPos: [18, 10.5, 14],
    sunColor: "#ffd29c",
    sunIntensity: 3.1,
    hemiSky: "#a6a8e6",
    hemiGround: "#86705e",
    hemiIntensity: 1.35,
    rimColor: "#ffd2a0",
    rimIntensity: 1.1,
    skyTop: "#5a7ad8",
    skyHorizon: "#ffd6a0",
    fogColor: "#f6d3b0",
    fogNear: 32,
    fogFar: 105,
    shadowRadius: 3,
  },
  overcast: {
    sunPos: [10, 24, 12],
    sunColor: "#e9f0fa",
    sunIntensity: 1.7,
    hemiSky: "#c2d0e2",
    hemiGround: "#7c7a6c",
    hemiIntensity: 1.7,
    rimColor: "#dfe8f4",
    rimIntensity: 0.5,
    skyTop: "#7d93b0",
    skyHorizon: "#d3dde8",
    fogColor: "#d0dae6",
    fogNear: 28,
    fogFar: 95,
    shadowRadius: 5,
  },
  night: {
    // Moonlit cartoon night: saturated blue, readable faces, warm practicals.
    sunPos: [-12, 18, 14],
    sunColor: "#9fbaff",
    sunIntensity: 2.0,
    hemiSky: "#3d5cb8",
    hemiGround: "#1f2547",
    hemiIntensity: 1.45,
    rimColor: "#7fa2ff",
    rimIntensity: 1.2,
    skyTop: "#0c1a4a",
    skyHorizon: "#2f4b94",
    fogColor: "#24397a",
    fogNear: 26,
    fogFar: 90,
    shadowRadius: 3,
  },
};

// ---------------------------------------------------------------------------
// Procedural Painted Canvas Textures (Deterministic)
// ---------------------------------------------------------------------------
function createFieldGroundTexture(
  soilCrackIntensity: number,
  tilledRatio: number,
  cropRatio: number,
  seed: number
): THREE.CanvasTexture {
  // Hand-painted ground: gouache dabs on the meadow, a soil field with layered
  // brown dabs, pebbles, short hairline cracks (dry) or furrows (tilled), and a
  // darker soil rim where the field meets the grass. 2048 px over 52 m.
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const rand = mulberry32(seed + 101);
    const dab = (x: number, y: number, rx: number, ry: number, rot: number, fill: string, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    };

    // Meadow
    ctx.fillStyle = "#6aa548";
    ctx.fillRect(0, 0, size, size);
    const greens = ["#7fbf52", "#5a9440", "#8ccf5c", "#4f8a3a", "#9bd36a"];
    for (let i = 0; i < 2600; i++) {
      dab(rand() * size, rand() * size, 14 + rand() * 46, 5 + rand() * 13, rand() * Math.PI,
        greens[Math.floor(rand() * greens.length)], 0.18 + rand() * 0.22);
    }
    // grass tufts (tiny strokes)
    ctx.lineCap = "round";
    for (let i = 0; i < 2200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = rand() > 0.5 ? "#3f7a30" : "#a6dc72";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6, y - 6 - rand() * 8);
      ctx.stroke();
    }

    // Field soil (dry hardpan -> tilled -> fertile)
    const dryColor = new THREE.Color("#d2a66a");
    const tilledColor = new THREE.Color("#8a5a35");
    const lushColor = new THREE.Color("#6b4428");
    const fieldColor = dryColor
      .clone()
      .lerp(tilledColor, THREE.MathUtils.clamp(tilledRatio, 0, 1))
      .lerp(lushColor, THREE.MathUtils.clamp(cropRatio * 0.6, 0, 0.6));
    const fx = size * 0.22;
    const fy = size * 0.24;
    const fw = size * 0.56;
    const fh = size * 0.54;

    // soft dark rim under the field edge
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#5b3d22";
    ctx.beginPath();
    ctx.roundRect(fx - 14, fy - 14, fw + 28, fh + 28, 80);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = `#${fieldColor.getHexString()}`;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 72);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 72);
    ctx.clip();
    const soilDabs = [
      `#${fieldColor.clone().offsetHSL(0, 0.04, 0.07).getHexString()}`,
      `#${fieldColor.clone().offsetHSL(0.01, 0.02, -0.07).getHexString()}`,
      `#${fieldColor.clone().offsetHSL(-0.01, -0.05, 0.03).getHexString()}`,
      `#${fieldColor.clone().offsetHSL(0.02, 0.08, -0.12).getHexString()}`,
    ];
    for (let i = 0; i < 2400; i++) {
      dab(fx + rand() * fw, fy + rand() * fh, 10 + rand() * 40, 4 + rand() * 12, rand() * Math.PI,
        soilDabs[Math.floor(rand() * soilDabs.length)], 0.22 + rand() * 0.25);
    }
    // pebbles: light top + dark underside (reads as painted, not photographic)
    for (let i = 0; i < 420; i++) {
      const x = fx + rand() * fw;
      const y = fy + rand() * fh;
      const r = 1.5 + rand() * 3;
      dab(x + 0.8, y + 1.1, r, r * 0.7, 0, "#5a3a22", 0.4);
      dab(x, y, r, r * 0.7, 0, `#${fieldColor.clone().offsetHSL(0, -0.05, 0.1).getHexString()}`, 0.7);
    }

    // Tilled furrows appear as holesCount or cropHeight increase
    const furrowAlpha = Math.max(tilledRatio * 0.55, cropRatio * 0.7);
    if (furrowAlpha > 0.05) {
      const rows = 28;
      for (let r = 0; r < rows; r++) {
        const ry = fy + 30 + (r / (rows - 1)) * (fh - 60);
        ctx.globalAlpha = furrowAlpha;
        ctx.strokeStyle = "#4a2e1a";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(fx, ry);
        for (let x = fx; x <= fx + fw; x += 64) ctx.lineTo(x, ry + Math.sin(x * 0.01 + r) * 3);
        ctx.stroke();
        ctx.globalAlpha = furrowAlpha * 0.6;
        ctx.strokeStyle = "#c08a58";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fx, ry - 9);
        for (let x = fx; x <= fx + fw; x += 64) ctx.lineTo(x, ry - 9 + Math.sin(x * 0.01 + r) * 3);
        ctx.stroke();
      }
    }

    // Dry hardpan: short hairline cracks, branching (not big scribbles)
    const crackAlpha = THREE.MathUtils.clamp(
      soilCrackIntensity * (1 - tilledRatio * 0.85) * (1 - cropRatio),
      0,
      1
    );
    if (crackAlpha > 0.05) {
      ctx.strokeStyle = "#6b4526";
      ctx.lineJoin = "round";
      for (let c = 0; c < 260; c++) {
        let cx = fx + rand() * fw;
        let cy = fy + rand() * fh;
        let ang = rand() * Math.PI * 2;
        ctx.globalAlpha = crackAlpha * (0.25 + rand() * 0.25);
        ctx.lineWidth = 1.0 + rand() * 1.0;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const segs = 3 + Math.floor(rand() * 4);
        for (let k = 0; k < segs; k++) {
          ang += (rand() - 0.5) * 1.2;
          const len = 5 + rand() * 9;
          cx += Math.cos(ang) * len;
          cy += Math.sin(ang) * len;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    }
    ctx.restore();

    // Soft dirt path leading from the porch toward the foreground
    dab(size * 0.5, size * 0.16, 96, 240, 0.12, "#c9a274", 0.75);
    for (let i = 0; i < 160; i++) {
      dab(size * 0.5 + (rand() - 0.5) * 150, size * 0.16 + (rand() - 0.5) * 420, 8 + rand() * 20, 4 + rand() * 8,
        rand() * Math.PI, rand() > 0.5 ? "#d8b688" : "#a88054", 0.35);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createSignTexture(signText: string): THREE.CanvasTexture {
  const width = 512;
  const height = 280;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Warm painted wood base
    ctx.fillStyle = "#c99254";
    ctx.fillRect(0, 0, width, height);

    // Horizontal plank seams & wood grain
    ctx.strokeStyle = "#8a5c30";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.5);
    ctx.lineTo(width, height * 0.5);
    ctx.stroke();

    ctx.strokeStyle = "rgba(110, 70, 34, 0.25)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const y = 14 + i * 19;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(width * 0.33, y - 4, width * 0.66, y + 4, width, y);
      ctx.stroke();
    }

    // Thick comic border
    ctx.strokeStyle = "#241726";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, width - 12, height - 12);

    // Corner nail heads
    const nails: [number, number][] = [
      [28, 28],
      [width - 28, 28],
      [28, height - 28],
      [width - 28, height - 28],
    ];
    ctx.fillStyle = "#3a3640";
    for (const [nx, ny] of nails) {
      ctx.beginPath();
      ctx.arc(nx, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Centered bold comic lettering
    const lines = signText.split("\n").map((l) => l.trim()).filter(Boolean);
    const fontSize = lines.length > 2 ? 38 : 46;
    ctx.font = `900 ${fontSize}px "Arial Black", "Liberation Sans", "DejaVu Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    const lineHeight = fontSize * 1.18;
    const totalHeight = lines.length * lineHeight;
    const startY = (height - totalHeight) / 2 + lineHeight / 2;

    lines.forEach((line, idx) => {
      // Cream halo keeps the lettering legible against the wood grain.
      ctx.strokeStyle = "#f8e7bf";
      ctx.lineWidth = 7;
      ctx.strokeText(line, width / 2, startY + idx * lineHeight, width - 64);
      ctx.fillStyle = "#120c18";
      ctx.fillText(line, width / 2, startY + idx * lineHeight, width - 64);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

// ---------------------------------------------------------------------------
// Sky Gradient Dome
// ---------------------------------------------------------------------------
const SkyDome: React.FC<{ topColor: string; horizonColor: string }> = ({
  topColor,
  horizonColor,
}) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(topColor) },
        uHorizon: { value: new THREE.Color(horizonColor) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.05, 0.55, h);
          gl_FragColor = vec4(mix(uHorizon, uTop, t), 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    material.uniforms.uTop.value.set(topColor);
    material.uniforms.uHorizon.value.set(horizonColor);
  }, [material, topColor, horizonColor]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh scale={[90, 90, 90]}>
      <sphereGeometry args={[1, 24, 16]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Foreground Hero Prop: Wooden Signpost
// ---------------------------------------------------------------------------
const WoodenSignpost: React.FC<{
  text: string;
  position?: [number, number, number];
  rotationY?: number;
}> = ({ text, position = [0.05, 0, 1.2], rotationY = -0.08 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const signTex = useMemo(() => createSignTexture(text), [text]);

  useEffect(() => {
    return () => {
      signTex.dispose();
    };
  }, [signTex]);

  useLayoutEffect(() => {
    if (groupRef.current) {
      applyToonPipeline(groupRef.current, {
        outline: false,
        castShadow: true,
        receiveShadow: true,
      });
    }
  }, [signTex]);

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      {/* Left & Right wooden stakes */}
      <mesh position={[-0.42, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 1.15, 0.1]} />
        <meshLambertMaterial color="#7d522c" />
      </mesh>
      <mesh position={[0.42, 0.54, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 1.12, 0.1]} />
        <meshLambertMaterial color="#7d522c" />
      </mesh>

      {/* Signboard slightly canted for cartoon personality */}
      <group position={[0, 1.05, 0.04]} rotation={[0, 0, 0.035]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.76, 0.08]} />
          <meshLambertMaterial color="#a6723e" />
        </mesh>
        {/* Front printed face */}
        <mesh position={[0, 0, 0.042]}>
          <planeGeometry args={[1.34, 0.72]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
        {/* Back printed face (optional for reverse-angle shots) */}
        <mesh position={[0, 0, -0.042]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.34, 0.72]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------------------
// World Mutation 1: Instanced Dig Craters & Dirt Mounds
// ---------------------------------------------------------------------------
const MAX_HOLES = 60;

const FieldDigCraters: React.FC<{ holesCount: number; seed: number }> = ({
  holesCount,
  seed,
}) => {
  const holeMeshRef = useRef<THREE.InstancedMesh>(null);
  const moundMeshRef = useRef<THREE.InstancedMesh>(null);
  const clampedCount = Math.max(0, Math.min(MAX_HOLES, Math.floor(holesCount)));

  const placements = useMemo(() => {
    const rand = mulberry32(seed + 404);
    const items: {
      x: number;
      z: number;
      radius: number;
      moundAngle: number;
      moundHeight: number;
    }[] = [];

    for (let i = 0; i < MAX_HOLES; i++) {
      // Keep first 3 holes close to the signpost for early story beats
      const spreadX = i < 3 ? 2.4 : 7.8;
      const spreadZ = i < 3 ? 2.2 : 6.4;
      const centerZ = i < 3 ? 0.4 : -0.8;

      let x = (rand() - 0.5) * spreadX * 2;
      let z = centerZ + (rand() - 0.5) * spreadZ * 2;

      // Avoid clipping directly through the signpost base
      if (Math.hypot(x - 0.05, z - 1.2) < 0.75) {
        x += x >= 0 ? 0.9 : -0.9;
      }

      items.push({
        x,
        z,
        radius: 0.32 + rand() * 0.42,
        moundAngle: rand() * Math.PI * 2,
        moundHeight: 0.18 + rand() * 0.24,
      });
    }
    return items;
  }, [seed]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    if (holeMeshRef.current && moundMeshRef.current) {
      for (let i = 0; i < MAX_HOLES; i++) {
        if (i < clampedCount) {
          const p = placements[i];
          // Dark recessed pit disc
          dummy.position.set(p.x, 0.015, p.z);
          dummy.rotation.set(-Math.PI / 2, 0, p.moundAngle);
          dummy.scale.set(p.radius, p.radius * 0.88, 1);
          dummy.updateMatrix();
          holeMeshRef.current.setMatrixAt(i, dummy.matrix);

          // Adjacent displaced dirt mound
          const mx = p.x + Math.cos(p.moundAngle) * (p.radius * 0.95);
          const mz = p.z + Math.sin(p.moundAngle) * (p.radius * 0.95);
          dummy.position.set(mx, p.moundHeight * 0.32, mz);
          dummy.rotation.set(0, p.moundAngle, 0);
          dummy.scale.set(p.radius * 0.85, p.moundHeight, p.radius * 0.78);
          dummy.updateMatrix();
          moundMeshRef.current.setMatrixAt(i, dummy.matrix);
        } else {
          dummy.position.set(0, -10, 0);
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          holeMeshRef.current.setMatrixAt(i, dummy.matrix);
          moundMeshRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      holeMeshRef.current.instanceMatrix.needsUpdate = true;
      moundMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [clampedCount, placements]);

  if (clampedCount === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={holeMeshRef}
        args={[undefined, undefined, MAX_HOLES]}
        receiveShadow
      >
        <circleGeometry args={[1, 14]} />
        <meshLambertMaterial color="#382315" />
      </instancedMesh>

      <instancedMesh
        ref={moundMeshRef}
        args={[undefined, undefined, MAX_HOLES]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[1, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshLambertMaterial color="#875c38" />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// World Mutation 2: Instanced Cornstalks, Sunflowers & Pumpkins
// ---------------------------------------------------------------------------
const CROP_ROWS = 9;
const CROP_COLS = 14;
const TOTAL_STALKS = CROP_ROWS * CROP_COLS;
const TOTAL_PUMPKINS = 24;

const FieldCropRows: React.FC<{
  cropHeight: number;
  seed: number;
  frame: number;
}> = ({ cropHeight, seed, frame }) => {
  const stalkRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const pumpkinRef = useRef<THREE.InstancedMesh>(null);
  const growth = THREE.MathUtils.clamp(cropHeight, 0, 1);

  const cropData = useMemo(() => {
    const rand = mulberry32(seed + 777);
    const stalks: { x: number; z: number; h: number; phase: number }[] = [];
    for (let r = 0; r < CROP_ROWS; r++) {
      for (let c = 0; c < CROP_COLS; c++) {
        const x = -6.8 + (c / (CROP_COLS - 1)) * 13.6 + (rand() - 0.5) * 0.25;
        const z = -6.2 + (r / (CROP_ROWS - 1)) * 9.8 + (rand() - 0.5) * 0.2;
        // Leave a neat clearing around the foreground signpost
        const clearings = [
          { x: 0.05, z: 1.2, r: 1.15 },
          // Keep the hero's marks clear in the harvest/final shots.
          { x: 1.2, z: 3.2, r: 1.0 },
          { x: 1.1, z: 2.6, r: 1.0 },
        ];
        if (clearings.some((c) => Math.hypot(x - c.x, z - c.z) < c.r)) continue;
        stalks.push({
          x,
          z,
          h: 1.05 + rand() * 0.55,
          phase: rand() * Math.PI * 2,
        });
      }
    }

    const pumpkins: { x: number; z: number; scale: number; rotY: number }[] = [];
    for (let i = 0; i < TOTAL_PUMPKINS; i++) {
      const x = -5.6 + rand() * 11.2;
      const z = -2.2 + rand() * 5.6;
      if (Math.hypot(x - 0.05, z - 1.2) < 1.2) continue;
      if (Math.hypot(x - 1.2, z - 3.2) < 1.0) continue;
      if (Math.hypot(x - 1.1, z - 2.6) < 1.0) continue;
      pumpkins.push({
        x,
        z,
        scale: 0.24 + rand() * 0.16,
        rotY: rand() * Math.PI * 2,
      });
    }

    return { stalks, pumpkins };
  }, [seed]);

  useLayoutEffect(() => {
    if (growth <= 0.01) return;
    const dummy = new THREE.Object3D();

    if (stalkRef.current && headRef.current) {
      for (let i = 0; i < TOTAL_STALKS; i++) {
        const s = cropData.stalks[i];
        if (!s) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          stalkRef.current.setMatrixAt(i, dummy.matrix);
          headRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const sway = Math.sin(frame * 0.07 + s.phase) * 0.06 * growth;
        const curH = s.h * growth;

        dummy.position.set(s.x, curH * 0.5, s.z);
        dummy.rotation.set(sway, s.phase, sway * 0.7);
        dummy.scale.set(0.085, curH, 0.085);
        dummy.updateMatrix();
        stalkRef.current.setMatrixAt(i, dummy.matrix);

        // Golden sunflower/corn top blooms once growth > 0.35
        const bloom = THREE.MathUtils.clamp((growth - 0.35) / 0.65, 0, 1);
        dummy.position.set(s.x + sway * curH, curH + 0.08 * bloom, s.z);
        dummy.rotation.set(0.25, s.phase, sway);
        dummy.scale.setScalar(0.22 * bloom);
        dummy.updateMatrix();
        headRef.current.setMatrixAt(i, dummy.matrix);
      }
      stalkRef.current.instanceMatrix.needsUpdate = true;
      headRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pumpkinRef.current) {
      const pumpkinGrowth = THREE.MathUtils.clamp((growth - 0.25) / 0.75, 0, 1);
      for (let i = 0; i < TOTAL_PUMPKINS; i++) {
        const p = cropData.pumpkins[i];
        if (!p || pumpkinGrowth <= 0.01) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          pumpkinRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const sc = p.scale * pumpkinGrowth;
        dummy.position.set(p.x, sc * 0.72, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(sc * 1.15, sc * 0.85, sc * 1.15);
        dummy.updateMatrix();
        pumpkinRef.current.setMatrixAt(i, dummy.matrix);
      }
      pumpkinRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [growth, frame, cropData]);

  if (growth <= 0.01) return null;

  return (
    <group>
      <instancedMesh
        ref={stalkRef}
        args={[undefined, undefined, TOTAL_STALKS]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.7, 1.0, 1, 6]} />
        <meshLambertMaterial color="#4e9434" />
      </instancedMesh>

      <instancedMesh
        ref={headRef}
        args={[undefined, undefined, TOTAL_STALKS]}
        castShadow
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshLambertMaterial color="#f5c431" />
      </instancedMesh>

      <instancedMesh
        ref={pumpkinRef}
        args={[undefined, undefined, TOTAL_PUMPKINS]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshLambertMaterial color="#eb7b26" />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Mode A: Stylized GLB Kitbash Set (auto-converted via applyToonPipeline)
// ---------------------------------------------------------------------------
/** Procedural porch that reads clearly in the "renting shovels" beat. */
const FarmhousePorch: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    if (rootRef.current) {
      applyToonPipeline(rootRef.current, {
        outline: false,
        castShadow: true,
        receiveShadow: true,
      });
    }
  }, []);

  return (
    <group ref={rootRef} position={[-4.4, 0, -8.35]} rotation={[0, 0.32, 0]}>
      {/* Deck */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 0.32, 1.9]} />
        <meshLambertMaterial color="#8f5f36" />
      </mesh>
      {/* Plank seams */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((px, i) => (
        <mesh key={`seam-${i}`} position={[px, 0.325, 0]} receiveShadow>
          <boxGeometry args={[0.04, 0.012, 1.86]} />
          <meshLambertMaterial color="#6d4527" />
        </mesh>
      ))}

      {/* Roof posts */}
      {[
        [-1.6, -0.75],
        [-1.6, 0.75],
        [1.6, -0.75],
        [1.6, 0.75],
      ].map(([px, pz], i) => (
        <mesh key={`post-${i}`} position={[px, 1.35, pz]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 2.1, 8]} />
          <meshLambertMaterial color="#e8decb" />
        </mesh>
      ))}

      {/* Pitched porch roof */}
      <mesh position={[0, 2.45, 0]} rotation={[0.12, 0, 0]} castShadow>
        <boxGeometry args={[3.95, 0.16, 2.1]} />
        <meshLambertMaterial color="#7d3229" />
      </mesh>

      {/* Front railing */}
      <mesh position={[0, 0.62, 0.92]} castShadow>
        <boxGeometry args={[3.5, 0.1, 0.1]} />
        <meshLambertMaterial color="#a6723e" />
      </mesh>
      {[-1.55, -0.75, 0.75, 1.55].map((px, i) => (
        <mesh key={`rail-${i}`} position={[px, 0.46, 0.92]} castShadow>
          <boxGeometry args={[0.08, 0.42, 0.08]} />
          <meshLambertMaterial color="#8a5d36" />
        </mesh>
      ))}

      {/* Bench */}
      <group position={[0, 0, 0.28]}>
        <mesh position={[0, 0.58, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.12, 0.55]} />
          <meshLambertMaterial color="#a6723e" />
        </mesh>
        <mesh position={[0, 0.9, -0.22]} castShadow>
          <boxGeometry args={[1.6, 0.5, 0.1]} />
          <meshLambertMaterial color="#9a6638" />
        </mesh>
        {[-0.62, 0.62].map((px, i) => (
          <mesh key={`benchleg-${i}`} position={[px, 0.3, 0]} castShadow>
            <boxGeometry args={[0.1, 0.6, 0.42]} />
            <meshLambertMaterial color="#6d4527" />
          </mesh>
        ))}
      </group>

      {/* Steps */}
      <mesh position={[0, 0.22, 1.12]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.16, 0.55]} />
        <meshLambertMaterial color="#9a6638" />
      </mesh>
      <mesh position={[0, 0.08, 1.42]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.16, 0.55]} />
        <meshLambertMaterial color="#8a5d36" />
      </mesh>
    </group>
  );
};

interface FarmGLBModelsProps {
  bladeAngle: number;
  lanternOn: boolean;
  onLoaded: () => void;
}

const FarmGLBModels: React.FC<FarmGLBModelsProps> = ({
  bladeAngle,
  lanternOn,
  onLoaded,
}) => {
  const houseGltf = useGLTF(staticFile(FARM_MODEL_PATHS.farmhouse));
  const barnGltf = useGLTF(staticFile(FARM_MODEL_PATHS.barn));
  const windmillGltf = useGLTF(staticFile(FARM_MODEL_PATHS.windmill));
  const siloGltf = useGLTF(staticFile(FARM_MODEL_PATHS.silo));
  const treeGltf = useGLTF(staticFile(FARM_MODEL_PATHS.tree));
  const fenceGltf = useGLTF(staticFile(FARM_MODEL_PATHS.fence));
  const coopGltf = useGLTF(staticFile(FARM_MODEL_PATHS.chickenCoop));

  const scenes = useMemo(() => {
    const farmhouse = houseGltf.scene.clone(true);
    const barn = barnGltf.scene.clone(true);
    const windmill = windmillGltf.scene.clone(true);
    const silo = siloGltf.scene.clone(true);
    const treeA = treeGltf.scene.clone(true);
    const treeB = treeGltf.scene.clone(true);
    const treeC = treeGltf.scene.clone(true);
    const fences = Array.from({ length: 5 }, () => fenceGltf.scene.clone(true));
    const coop = coopGltf.scene.clone(true);

    const heroOpts = {
      outline: false,
      castShadow: true,
      receiveShadow: true,
    };

    applyToonPipeline(farmhouse, heroOpts);
    applyToonPipeline(barn, heroOpts);
    applyToonPipeline(windmill, heroOpts);
    applyToonPipeline(silo, heroOpts);
    applyToonPipeline(coop, heroOpts);
    fences.forEach((segment) =>
      applyToonPipeline(segment, heroOpts)
    );
    // Trees get ink from the screen-space InkPass like everything else
    applyToonPipeline(treeA, { ...heroOpts, outline: false });
    applyToonPipeline(treeB, { ...heroOpts, outline: false });
    applyToonPipeline(treeC, { ...heroOpts, outline: false });

    // Optional warm window emissive toggle on meshes named "*window*"
    farmhouse.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && /window/i.test(obj.name)) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshToonMaterial;
        if (mat && "emissive" in mat) {
          mat.emissive = new THREE.Color(lanternOn ? "#ffbe55" : "#000000");
          mat.emissiveIntensity = lanternOn ? 0.9 : 0;
        }
      }
    });

    // The farm pack names the rotor mesh "TowerWindmill_Blades_Cylinder.006",
    // so match by substring instead of an exact object name.
    let bladesPivot: THREE.Object3D | null = null;
    windmill.traverse((obj) => {
      if (!bladesPivot && /blade|rotor/i.test(obj.name)) {
        bladesPivot = obj;
      }
    });

    return {
      farmhouse,
      barn,
      windmill,
      silo,
      treeA,
      treeB,
      treeC,
      fences,
      coop,
      bladesPivot,
    };
  }, [
    houseGltf,
    barnGltf,
    windmillGltf,
    siloGltf,
    treeGltf,
    fenceGltf,
    coopGltf,
    lanternOn,
  ]);

  useLayoutEffect(() => {
    if (scenes.bladesPivot) {
      scenes.bladesPivot.rotation.z = bladeAngle;
    }
  }, [scenes, bladeAngle]);

  useLayoutEffect(() => {
    onLoaded();
  }, [onLoaded]);

  return (
    <group>
      <FarmhousePorch />
      <primitive object={scenes.farmhouse} position={[-4.4, 0, -9.8]} rotation={[0, 0.32, 0]} scale={0.45} />
      <primitive object={scenes.barn} position={[5.2, 0, -10.8]} rotation={[0, -0.28, 0]} scale={0.5} />
      <primitive object={scenes.silo} position={[8.2, 0, -12.0]} scale={0.5} />
      <primitive object={scenes.windmill} position={[1.2, 0, -13.6]} rotation={[0, -0.12, 0]} scale={0.45} />
      <primitive object={scenes.coop} position={[-7.0, 0, -4.9]} rotation={[0, 0.5, 0]} scale={1.0} />
      <primitive object={scenes.treeA} position={[-9.2, 0, -7.8]} scale={0.0085} />
      <primitive object={scenes.treeB} position={[9.8, 0, -6.4]} rotation={[0, 1.4, 0]} scale={0.0075} />
      <primitive object={scenes.treeC} position={[-8.6, 0, -13.0]} scale={0.01} />
      {/* Fence line, with a gap in front of the porch */}
      {[-8.1, -1.62, 1.62, 4.86, 8.1].map((fx, i) => (
        <primitive
          key={`fence-${i}`}
          object={scenes.fences[i]}
          position={[fx, 0, -6.7]}
          scale={0.55}
        />
      ))}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Graceful fallback when the .glb pack is missing or corrupt
// ---------------------------------------------------------------------------
class FarmGLBErrorBoundary extends React.Component<
  {
    fallback: React.ReactNode;
    onFallback: () => void;
    children: React.ReactNode;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(
      "[FarmValleyStage] .glb assets failed to load; rendering procedural fallback.",
      error
    );
    this.props.onFallback();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Mode B: Stylized Procedural Stand-In Architecture (Zero external assets needed)
// ---------------------------------------------------------------------------
const ProceduralFarmFallback: React.FC<{
  bladeAngle: number;
  lanternOn: boolean;
}> = ({ bladeAngle, lanternOn }) => {
  const rootRef = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    if (rootRef.current) {
      applyToonPipeline(rootRef.current, {
        outline: false,
        castShadow: true,
        receiveShadow: true,
      });
    }
  }, [lanternOn]);

  const windowColor = lanternOn ? "#ffd370" : "#5e7f9e";
  const windowEmissive = lanternOn ? "#ffaa33" : "#000000";

  return (
    <group ref={rootRef}>
      {/* Stylized Shingled Farmhouse + Porch */}
      <group position={[-4.2, 0, -9.2]} rotation={[0, 0.32, 0]}>
        {/* Main house walls */}
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 3.6, 3.4]} />
          <meshLambertMaterial color="#f2e6cf" />
        </mesh>
        {/* Pitched roof */}
        <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.55, 1.9, 4]} />
          <meshLambertMaterial color="#9c3d32" />
        </mesh>
        {/* Porch deck & awning */}
        <mesh position={[0, 0.22, 2.25]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 0.44, 1.3]} />
          <meshLambertMaterial color="#8f5f36" />
        </mesh>
        <mesh position={[0, 2.45, 2.25]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[4.6, 0.16, 1.55]} />
          <meshLambertMaterial color="#7d3229" />
        </mesh>
        {[-1.9, -0.65, 0.65, 1.9].map((px, i) => (
          <mesh key={i} position={[px, 1.35, 2.75]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 2.0, 8]} />
            <meshLambertMaterial color="#e8decb" />
          </mesh>
        ))}
        {/* Windows */}
        {[-1.2, 1.2].map((wx, i) => (
          <mesh key={i} position={[wx, 2.1, 1.72]}>
            <boxGeometry args={[0.85, 0.9, 0.08]} />
            <meshLambertMaterial
              color={windowColor}
              emissive={windowEmissive}
              emissiveIntensity={lanternOn ? 0.85 : 0}
            />
          </mesh>
        ))}
      </group>

      {/* Red Barn & Silo */}
      <group position={[5.4, 0, -11.0]} rotation={[0, -0.28, 0]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 4.4, 4.2]} />
          <meshLambertMaterial color="#b5332a" />
        </mesh>
        <mesh position={[0, 5.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.8, 1.8, 4]} />
          <meshLambertMaterial color="#4c454a" />
        </mesh>
        {/* White barn X-door */}
        <mesh position={[0, 1.3, 2.12]}>
          <boxGeometry args={[1.9, 2.5, 0.1]} />
          <meshLambertMaterial color="#f5efe6" />
        </mesh>
        {/* Grain Silo */}
        <group position={[3.3, 0, -0.5]}>
          <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.15, 1.2, 6.2, 14]} />
            <meshLambertMaterial color="#c4c2bd" />
          </mesh>
          <mesh position={[0, 6.2, 0]} castShadow>
            <sphereGeometry args={[1.16, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshLambertMaterial color="#808b96" />
          </mesh>
        </group>
      </group>

      {/* Rotating Farm Windmill */}
      <group position={[1.2, 0, -13.2]} rotation={[0, -0.1, 0]}>
        <mesh position={[0, 3.6, 0]} castShadow>
          <cylinderGeometry args={[0.42, 1.15, 7.2, 8]} />
          <meshLambertMaterial color="#9c7046" />
        </mesh>
        <group position={[0, 6.8, 0.55]} rotation={[0, 0, bladeAngle]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.22, 0.4, 10]} />
            <meshLambertMaterial color="#403a42" />
          </mesh>
          {[0, 1, 2, 3].map((idx) => (
            <group key={idx} rotation={[0, 0, (idx * Math.PI) / 2]}>
              <mesh position={[0, 1.45, 0]} castShadow>
                <boxGeometry args={[0.48, 2.5, 0.08]} />
                <meshLambertMaterial color="#d4a66a" />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Low-poly Wooden Fence Line */}
      {Array.from({ length: 11 }).map((_, idx) => {
        const fx = -9.5 + idx * 1.9;
        return (
          <group key={idx} position={[fx, 0, -6.5]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.14, 1.1, 0.14]} />
              <meshLambertMaterial color="#8a5d36" />
            </mesh>
            {idx < 10 && (
              <>
                <mesh position={[0.95, 0.82, 0]} castShadow>
                  <boxGeometry args={[1.9, 0.1, 0.08]} />
                  <meshLambertMaterial color="#9e6d42" />
                </mesh>
                <mesh position={[0.95, 0.44, 0]} castShadow>
                  <boxGeometry args={[1.9, 0.1, 0.08]} />
                  <meshLambertMaterial color="#9e6d42" />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Hill dressing: instanced low-poly trees and bushes on the rolling hills so
// the backdrop has inked silhouettes and painted detail instead of three bare
// green domes. Deterministic placement on the hemi-ellipsoid surfaces.
// ---------------------------------------------------------------------------
const HILLS: { c: [number, number, number]; s: [number, number, number] }[] = [
  { c: [-14, 0, 0], s: [15, 5.2, 10] },
  { c: [4, 0, -4], s: [18, 6.4, 12] },
  { c: [18, 0, 1], s: [14, 4.6, 9] },
];
const HILL_TREES = 64;

const HillTrees: React.FC<{ seed: number }> = ({ seed }) => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const rand = mulberry32(seed + 9090);
    const out: { x: number; y: number; z: number; h: number; r: number; col: THREE.Color; rot: number }[] = [];
    const greens = ["#3f8a35", "#2f7a3a", "#5a9e3c", "#46913f", "#6aa842"];
    let guard = 0;
    while (out.length < HILL_TREES && guard++ < 4000) {
      const hill = HILLS[Math.floor(rand() * HILLS.length)];
      // favour the camera-facing half of each hill
      const u = (rand() * 2 - 1) * 0.92;
      const v = 0.05 + rand() * 0.85;
      const k = 1 - u * u - v * v;
      if (k <= 0.02) continue;
      const x = hill.c[0] + u * hill.s[0];
      const z = hill.c[2] + v * hill.s[2];
      const y = hill.s[1] * Math.sqrt(k) - 0.15;
      const h = 1.1 + rand() * 1.4;
      out.push({ x, y, z, h, r: h * (0.42 + rand() * 0.18), col: new THREE.Color(greens[Math.floor(rand() * greens.length)]), rot: rand() * Math.PI });
    }
    return out;
  }, [seed]);

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    items.forEach((it, i) => {
      d.position.set(it.x, it.y + it.h * 0.25, it.z);
      d.rotation.set(0, it.rot, 0);
      d.scale.set(it.h * 0.09, it.h * 0.5, it.h * 0.09);
      d.updateMatrix();
      trunkRef.current?.setMatrixAt(i, d.matrix);
      d.position.set(it.x, it.y + it.h * 0.72, it.z);
      d.scale.set(it.r, it.r * 1.15, it.r);
      d.updateMatrix();
      crownRef.current?.setMatrixAt(i, d.matrix);
      crownRef.current?.setColorAt(i, it.col);
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (crownRef.current) {
      crownRef.current.instanceMatrix.needsUpdate = true;
      if (crownRef.current.instanceColor) crownRef.current.instanceColor.needsUpdate = true;
    }
  }, [items]);

  return (
    <group position={[0, -0.4, -24]}>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, items.length]} castShadow>
        <cylinderGeometry args={[0.7, 1, 1, 6]} />
        <meshLambertMaterial color="#7a4e2c" />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, items.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 0]} />
        <meshLambertMaterial color="#ffffff" />
      </instancedMesh>
    </group>
  );
};

// ---------------------------------------------------------------------------
// Main Stage Export: FarmValleyStage
// ---------------------------------------------------------------------------
export const FarmValleyStage: React.FC<FarmValleyStageProps> = ({
  state,
  draft = false,
  useProceduralFallback = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { scene } = useThree();

  const holesCount = state?.holesCount ?? 0;
  const cropHeight = state?.cropHeight ?? 0;
  const timeOfDay: TimeOfDay = state?.timeOfDay ?? "day";
  const signText = state?.signText ?? "THERE IS NO GOLD\nBURIED HERE";
  const lanternOn = state?.lanternOn ?? timeOfDay === "night";
  const windmillSpeed = state?.windmillSpeed ?? 0.9;
  const soilCrackIntensity = state?.soilCrackIntensity ?? 0.85;
  const seed = state?.seed ?? 1337;

  const preset = LIGHT_PRESETS[timeOfDay];
  const shadowSize = draft ? 1024 : 2048;
  const bladeAngle = (frame / fps) * windmillSpeed;

  // `<color attach="background">` / `<fog attach="fog">` only bind to the
  // scene when they are direct children of it. Set them imperatively so the
  // stage behaves the same at any nesting depth.
  useLayoutEffect(() => {
    const previousBackground = scene.background;
    const previousFog = scene.fog;
    scene.background = new THREE.Color(preset.skyHorizon);
    scene.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);
    return () => {
      scene.background = previousBackground;
      scene.fog = previousFog;
    };
  }, [
    scene,
    preset.skyHorizon,
    preset.fogColor,
    preset.fogNear,
    preset.fogFar,
  ]);

  // Deterministic asset gate: hold Remotion frame capture until .glb kit mounts
  const [renderHandle] = useState<number | null>(() =>
    useProceduralFallback ? null : delayRender("Loading FarmValleyStage GLB models")
  );
  const resolvedRef = useRef(false);

  const handleModelsLoaded = useMemo(
    () => () => {
      if (renderHandle !== null && !resolvedRef.current) {
        resolvedRef.current = true;
        continueRender(renderHandle);
      }
    },
    [renderHandle]
  );

  // Safety cleanup in case stage unmounts before load finishes
  useEffect(() => {
    return () => {
      if (renderHandle !== null && !resolvedRef.current) {
        resolvedRef.current = true;
        continueRender(renderHandle);
      }
    };
  }, [renderHandle]);

  const groundTexture = useMemo(() => {
    const tilledRatio = THREE.MathUtils.clamp(holesCount / 36, 0, 1);
    return createFieldGroundTexture(soilCrackIntensity, tilledRatio, cropHeight, seed);
  }, [soilCrackIntensity, holesCount, cropHeight, seed]);

  useEffect(() => {
    return () => {
      groundTexture.dispose();
    };
  }, [groundTexture]);

  // Painted albedo breakup on every procedural world material (ground, hills,
  // craters, crops, porch...). Characters/children live outside `worldRef`.
  const worldRef = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    worldRef.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        const lam = mat as THREE.MeshLambertMaterial;
        if (!lam.isMeshLambertMaterial && !(mat as THREE.MeshToonMaterial).isMeshToonMaterial) continue;
        if ((mat.userData as { paintDetail?: boolean }).paintDetail) continue;
        addPaintDetail(mat, lam.map ? 0.1 : 0.16);
        mat.needsUpdate = true;
      }
    });
  });

  return (
    <group name="FarmValleyStage">
      <group ref={worldRef} name="FarmWorld">
      <SkyDome topColor={preset.skyTop} horizonColor={preset.skyHorizon} />

      {/* Primary Lighting Rig */}
      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />
      <directionalLight
        position={preset.sunPos}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1}
        shadow-camera-far={65}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-radius={preset.shadowRadius}
      />
      {/* Cool rim / back light (no shadows): edges of characters and props
          catch a light line against the background like the reference. */}
      <directionalLight
        position={[-preset.sunPos[0] * 0.6, preset.sunPos[1] * 0.7, -Math.abs(preset.sunPos[2]) - 8]}
        color={preset.rimColor}
        intensity={preset.rimIntensity}
      />

      {/* Warm Porch / Night Lantern Practical Light */}
      {lanternOn && (
        <pointLight
          position={[-3.2, 2.2, -6.5]}
          color="#ffb357"
          intensity={timeOfDay === "night" ? 6.5 : 2.2}
          distance={16}
          decay={2}
        />
      )}

      {/* Valley Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <meshLambertMaterial map={groundTexture} />
      </mesh>

      {/* Rolling Background Hills (inked by the InkPass) + tree dressing */}
      <HillTrees seed={seed} />
      <group position={[0, -0.4, -24]}>
        <mesh position={[-14, 0, 0]} scale={[15, 5.2, 10]} receiveShadow>
          <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshLambertMaterial color="#5fa344" />
        </mesh>
        <mesh position={[4, 0, -4]} scale={[18, 6.4, 12]} receiveShadow>
          <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshLambertMaterial color="#4f9640" />
        </mesh>
        <mesh position={[18, 0, 1]} scale={[14, 4.6, 9]} receiveShadow>
          <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshLambertMaterial color="#6aae4c" />
        </mesh>
      </group>

      {/* Stateful World Mutations */}
      <FieldDigCraters holesCount={holesCount} seed={seed} />
      <FieldCropRows cropHeight={cropHeight} seed={seed} frame={frame} />
      <WoodenSignpost text={signText} />

      {/* Architecture Set (.glb Kitbash or Procedural Stand-In) */}
      {useProceduralFallback ? (
        <ProceduralFarmFallback bladeAngle={bladeAngle} lanternOn={lanternOn} />
      ) : (
        <FarmGLBErrorBoundary
          onFallback={handleModelsLoaded}
          fallback={
            <ProceduralFarmFallback
              bladeAngle={bladeAngle}
              lanternOn={lanternOn}
            />
          }
        >
          <Suspense fallback={null}>
            <FarmGLBModels
              bladeAngle={bladeAngle}
              lanternOn={lanternOn}
              onLoaded={handleModelsLoaded}
            />
          </Suspense>
        </FarmGLBErrorBoundary>
      )}

      </group>
      {/* Episode Cast, InstancedCrowd, and DeterministicVFX */}
      {children}
    </group>
  );
};

export default FarmValleyStage;
