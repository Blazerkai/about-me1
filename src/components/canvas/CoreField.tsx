"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { coreVertexShader, coreFragmentShader } from "./coreShader";
import { particleVertexShader, particleFragmentShader } from "./particleShader";
import { scrollSignal, pointerSignal, transitionSignal, colorOverrideSignal } from "@/lib/scrollProgress";

const CoreMaterial = shaderMaterial(
  {
    uTime: 0,
    uDisplace: 0.35,
    uPointerStrength: 0,
    uPointer: new THREE.Vector3(1, 0, 0),
    uColorA: new THREE.Color("#4d7cff"),
    uColorB: new THREE.Color("#b9ff3f"),
    uOpacity: 0.85,
    uDissolve: 0,
  },
  coreVertexShader,
  coreFragmentShader
);

const ParticleMaterial = shaderMaterial(
  {
    uTime: 0,
    uSpread: 0.4,
    uSize: 6,
    uPixelRatio: 1,
    uPointer: new THREE.Vector3(1, 0, 0),
    uPointerStrength: 0,
    uColor: new THREE.Color("#eeece6"),
  },
  particleVertexShader,
  particleFragmentShader
);

extend({ CoreMaterial, ParticleMaterial });

declare module "@react-three/fiber" {
  interface ThreeElements {
    coreMaterial: Record<string, unknown>;
    particleMaterial: Record<string, unknown>;
  }
}

// Deterministic pseudo-random in [0, 1), seeded by index — keeps the
// particle layout pure/stable across re-renders instead of using Math.random.
function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function useFibonacciSphere(count: number, radius: number) {
  return useMemo(() => {
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      positions[i * 3] = x * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = z * radius;
      randoms[i] = seededRandom(i);
    }
    return { positions, randoms };
  }, [count, radius]);
}

type Props = {
  particleCount?: number;
  quality?: "low" | "high";
  offset?: [number, number, number];
};

export default function CoreField({
  particleCount = 3200,
  quality = "high",
  offset = [0.9, -0.15, 0],
}: Props) {
  const coreRef = useRef<THREE.ShaderMaterial>(null);
  const particleRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const pointerVec = useRef(new THREE.Vector3(1, 0, 0));

  const { positions, randoms } = useFibonacciSphere(particleCount, 2.1);

  const chapterColors = useMemo(
    () => [
      { a: new THREE.Color("#4d7cff"), b: new THREE.Color("#b9ff3f") },
      { a: new THREE.Color("#b9ff3f"), b: new THREE.Color("#4d7cff") },
      { a: new THREE.Color("#ff5a36"), b: new THREE.Color("#b9ff3f") },
      { a: new THREE.Color("#4d7cff"), b: new THREE.Color("#ff5a36") },
      { a: new THREE.Color("#b9ff3f"), b: new THREE.Color("#eeece6") },
      { a: new THREE.Color("#ff5a36"), b: new THREE.Color("#4d7cff") },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { progress } = scrollSignal.get();
    const pointer = pointerSignal.get();
    const dissolve = transitionSignal.get();
    const override = colorOverrideSignal.get();

    // smoothed pointer for shader-space use (project screen-space to a
    // rough sphere-surface direction so proximity effects feel physical)
    pointerVec.current.set(pointer.x * 1.6, pointer.y * 1.6, 1).normalize();

    const chapterFloat = progress * (chapterColors.length - 1);
    const idx = Math.min(chapterColors.length - 2, Math.floor(chapterFloat));
    const localT = chapterFloat - idx;
    const colorA = chapterColors[idx].a.clone().lerp(chapterColors[idx + 1].a, localT);
    const colorB = chapterColors[idx].b.clone().lerp(chapterColors[idx + 1].b, localT);
    if (override) {
      const overrideColor = new THREE.Color(override);
      colorA.lerp(overrideColor, 0.85);
      colorB.lerp(overrideColor, 0.4);
    }

    if (coreRef.current) {
      const u = coreRef.current.uniforms;
      u.uTime.value = t;
      u.uColorA.value.lerp(colorA, 0.06);
      u.uColorB.value.lerp(colorB, 0.06);
      u.uPointer.value.lerp(pointerVec.current, 0.05);
      u.uPointerStrength.value = THREE.MathUtils.damp(
        u.uPointerStrength.value,
        0.6,
        4,
        delta
      );
      u.uDisplace.value = 0.28 + Math.sin(progress * Math.PI) * 0.22;
      u.uDissolve.value = THREE.MathUtils.damp(u.uDissolve.value, dissolve, 6, delta);
    }

    if (particleRef.current) {
      const u = particleRef.current.uniforms;
      u.uTime.value = t;
      u.uPointer.value.copy(pointerVec.current);
      u.uPointerStrength.value = coreRef.current?.uniforms.uPointerStrength.value ?? 0;
      u.uColor.value.lerp(override ? new THREE.Color(override) : colorB, 0.06);
      // Particles fly outward as the core dissolves, then relax back into
      // formation on the far side of the seam — the object is breaking
      // apart into the field rather than just vanishing.
      const burst = Math.sin(dissolve * Math.PI);
      u.uSpread.value = THREE.MathUtils.damp(u.uSpread.value, 0.4 + burst * 2.6, 5, delta);
      u.uSize.value = THREE.MathUtils.damp(u.uSize.value, 6 + burst * 5, 5, delta);
    }

    if (groupRef.current) {
      // Pointer tilt is applied directly to the object (not just the
      // camera) so the core visibly turns toward the cursor even in
      // viewing configurations where camera parallax alone reads as flat.
      const targetTiltY = t * 0.045 + progress * Math.PI * 0.6 + pointer.x * 0.5;
      const targetTiltX = Math.sin(t * 0.08) * 0.06 - pointer.y * 0.32;
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetTiltY,
        3,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        targetTiltX,
        3,
        delta
      );
    }
  });

  const detail = quality === "high" ? 5 : 3;

  return (
    <group ref={groupRef} position={offset}>
      <mesh>
        <icosahedronGeometry args={[1.1, detail]} />
        <coreMaterial
          ref={coreRef}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aRandom" args={[randoms, 1]} />
        </bufferGeometry>
        <particleMaterial
          ref={particleRef}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uPixelRatio={typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1}
        />
      </points>
    </group>
  );
}
