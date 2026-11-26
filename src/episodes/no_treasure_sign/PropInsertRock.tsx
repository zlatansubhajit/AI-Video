import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { getToonGradientMap } from "../../engine/toon/applyToonPipeline";
import { createSignTexture } from "../../engine/stages/FarmValleyStage";

export type RockInsertMode = "gleam" | "peel";

export interface PropInsertRockProps {
  mode: RockInsertMode;
  /** Absolute episode frame this insert starts on. */
  startFrame: number;
  /** Absolute episode frame this insert ends on. */
  endFrame: number;
  draft?: boolean;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function createDirtTexture(seed: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rand = mulberry32(seed);

  ctx.fillStyle = "#6a4a30";
  ctx.fillRect(0, 0, size, size);

  // Painterly clods
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 13;
    ctx.fillStyle = rand() > 0.5 ? "rgba(92, 63, 40, 0.55)" : "rgba(126, 91, 58, 0.5)";
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dry cracks
  ctx.strokeStyle = "rgba(48, 30, 18, 0.55)";
  ctx.lineWidth = 2.5;
  for (let c = 0; c < 26; c++) {
    let x = rand() * size;
    let y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rand() - 0.5) * 44;
      y += (rand() - 0.5) * 44;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createBackdropTexture(mode: RockInsertMode): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const warm = mode === "gleam";
  const grad = ctx.createRadialGradient(
    w * 0.52,
    h * 0.48,
    w * 0.05,
    w * 0.5,
    h * 0.55,
    w * 0.72
  );
  if (warm) {
    grad.addColorStop(0, "#8a6338");
    grad.addColorStop(0.45, "#5a3f27");
    grad.addColorStop(1, "#241812");
  } else {
    grad.addColorStop(0, "#6b7074");
    grad.addColorStop(0.45, "#444a4e");
    grad.addColorStop(1, "#1d2225");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle painted brush streaks
  const rand = mulberry32(warm ? 88 : 91);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = warm ? "rgba(255, 205, 130, 0.06)" : "rgba(220, 235, 245, 0.05)";
    ctx.fillRect(rand() * w, rand() * h, 10 + rand() * 70, 2 + rand() * 5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const MacroSky: React.FC<{ mode: RockInsertMode }> = ({ mode }) => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(mode === "gleam" ? "#2b1d14" : "#20262a") },
        uHorizon: {
          value: new THREE.Color(mode === "gleam" ? "#8a6338" : "#5b6368"),
        },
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
          float t = smoothstep(-0.15, 0.5, h);
          gl_FragColor = vec4(mix(uHorizon, uTop, t), 1.0);
        }
      `,
    });
  }, [mode]);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh scale={[14, 14, 14]}>
      <sphereGeometry args={[1, 24, 16]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

/** Deterministic sparkle shards orbiting the gold rock. */
const GoldGlint: React.FC<{ frame: number; intensity: number }> = ({
  frame,
  intensity,
}) => {
  const gradientMap = useMemo(() => getToonGradientMap(3), []);
  const shards = useMemo(() => {
    const rand = mulberry32(4411);
    return Array.from({ length: 10 }, (_, i) => ({
      angle: (i / 10) * Math.PI * 2 + rand() * 0.5,
      radius: 0.2 + rand() * 0.24,
      y: 0.12 + rand() * 0.36,
      size: 0.018 + rand() * 0.03,
      phase: rand() * Math.PI * 2,
    }));
  }, []);

  return (
    <group>
      {shards.map((s, i) => {
        const pulse = 0.55 + 0.45 * Math.sin(frame * 0.42 + s.phase);
        const sc = s.size * (0.5 + pulse * 1.3) * intensity;
        return (
          <mesh
            key={i}
            position={[
              Math.cos(s.angle) * s.radius,
              s.y + Math.sin(frame * 0.09 + s.phase) * 0.03,
              Math.sin(s.angle) * s.radius,
            ]}
            rotation={[frame * 0.05 + s.phase, frame * 0.07, 0]}
            scale={Math.max(0.0001, sc)}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshToonMaterial
              color="#fff0a8"
              emissive="#ffb524"
              emissiveIntensity={1.6}
              gradientMap={gradientMap}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const PropInsertRock: React.FC<PropInsertRockProps> = ({
  mode,
  startFrame,
  endFrame,
  draft = false,
}) => {
  const frame = useCurrentFrame();
  const gradientMap = useMemo(() => getToonGradientMap(3), []);
  const dirtTexture = useMemo(() => createDirtTexture(mode === "gleam" ? 31 : 47), [mode]);
  const backdropTexture = useMemo(() => createBackdropTexture(mode), [mode]);
  const signTexture = useMemo(
    () => createSignTexture("NO TREASURE\nBURIED HERE"),
    []
  );
  const rootRef = useRef<THREE.Group>(null);
  const shadowSize = draft ? 1024 : 2048;

  useEffect(
    () => () => {
      dirtTexture.dispose();
      backdropTexture.dispose();
      signTexture.dispose();
    },
    [dirtTexture, backdropTexture, signTexture]
  );

  const local = Math.max(0, frame - startFrame);
  const duration = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, local / duration);
  const peel = mode === "peel" ? progress : 0;
  const shellScale = 1.015 - peel * 0.28;
  const shellOpacity = Math.max(0.05, 1 - peel * 0.95);
  const glintIntensity =
    mode === "gleam" ? 0.75 + 0.35 * Math.sin(frame * 0.35) : 0.35;

  useLayoutEffect(() => {
    if (rootRef.current) {
      rootRef.current.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = mesh.name !== "macro_ground" && mesh.name !== "macro_backdrop";
          mesh.receiveShadow = mesh.name !== "macro_backdrop";
        }
      });
    }
  }, []);

  return (
    <group ref={rootRef} name="PropInsertRock">
      <MacroSky mode={mode} />

      {/* re-lit for the PostChain's Neutral tone map (was tuned for ACES) */}
      <hemisphereLight args={[mode === "gleam" ? "#8fa3e8" : "#b9c8e8", "#5a4030", mode === "gleam" ? 1.3 : 1.6]} />
      <directionalLight
        position={[2.2, 3.4, 2.6]}
        color={mode === "gleam" ? "#ffd79a" : "#dfe9f2"}
        intensity={mode === "gleam" ? 2.4 : 2.8}
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={2}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <pointLight
        position={[0.2, 0.5, 0.7]}
        color="#ffc45c"
        intensity={mode === "gleam" ? 1.3 : 0.8}
        distance={4}
        decay={2}
      />

      {/* Painted studio backdrop */}
      <mesh name="macro_backdrop" position={[0, 2.4, -4.2]}>
        <planeGeometry args={[13, 10]} />
        <meshBasicMaterial map={backdropTexture} depthWrite={false} />
      </mesh>

      {/* Dirt ground */}
      <mesh
        name="macro_ground"
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[14, 14]} />
        <meshToonMaterial map={dirtTexture} gradientMap={gradientMap} />
      </mesh>

      {/* Dirt mound the stone sits in */}
      <mesh position={[0, 0.02, 0.08]} scale={[0.62, 0.2, 0.55]} castShadow receiveShadow>
        <sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshToonMaterial color="#7a5638" gradientMap={gradientMap} />
      </mesh>

      {/* Signpost rising behind the stone */}
      <group position={[0, 0, -0.62]}>
        <mesh position={[-0.48, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 1.24, 0.1]} />
          <meshToonMaterial color="#7d522c" gradientMap={gradientMap} />
        </mesh>
        <mesh position={[0.48, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.1, 1.24, 0.1]} />
          <meshToonMaterial color="#7d522c" gradientMap={gradientMap} />
        </mesh>
        <group position={[0, 1.16, 0.03]} rotation={[0, 0, 0.035]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.82, 0.08]} />
            <meshToonMaterial color="#a6723e" gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[1.46, 0.78]} />
            <meshBasicMaterial map={signTexture} />
          </mesh>
        </group>
      </group>

      {/* Grey stone base */}
      <mesh position={[0, 0.18, 0.08]} scale={[1, 0.82, 0.92]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshToonMaterial color="#5d5d59" gradientMap={gradientMap} />
      </mesh>
      <mesh position={[-0.04, 0.3, 0.02]} scale={[0.55, 0.45, 0.6]} castShadow>
        <dodecahedronGeometry args={[0.18, 0]} />
        <meshToonMaterial color="#7a7a73" gradientMap={gradientMap} />
      </mesh>

      {/* Gold paint shell (shrinks and fades on the peel reveal) */}
      <mesh
        position={[0, 0.18, 0.08]}
        scale={[shellScale, shellScale * 0.82, shellScale * 0.92]}
        castShadow
      >
        <dodecahedronGeometry args={[0.245, 0]} />
        <meshToonMaterial
          color="#f0a800"
          emissive="#ff8a00"
          emissiveIntensity={mode === "gleam" ? 0.55 : 0.3}
          transparent
          opacity={shellOpacity}
          gradientMap={gradientMap}
        />
      </mesh>

      <GoldGlint frame={frame} intensity={glintIntensity} />

      {/* Floating dust motes for depth */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 0.5 + (i % 3) * 0.18;
        return (
          <mesh
            key={`mote-${i}`}
            position={[
              Math.cos(a + frame * 0.004) * r,
              0.2 + ((i * 0.13 + frame * 0.002) % 0.8),
              Math.sin(a + frame * 0.004) * r,
            ]}
            scale={0.008 + (i % 4) * 0.003}
          >
            <sphereGeometry args={[1, 6, 6]} />
            <meshBasicMaterial color="#ffe6b0" transparent opacity={0.5} />
          </mesh>
        );
      })}
    </group>
  );
};
