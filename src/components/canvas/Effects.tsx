"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ChromaticAberrationEffect } from "postprocessing";
import { transitionSignal } from "@/lib/scrollProgress";

// Chromatic aberration spikes only during the Hero -> Work punch-through,
// reading as a lens-tearing burst at the moment the camera passes through
// the dissolving core, then settles back to zero.
//
// Built by hand (not the <ChromaticAberration> wrapper) and mounted via
// <primitive>: the wrapper's internal useMemo keys off JSON.stringify(props),
// and a `ref` prop on a non-forwardRef component lands in those rest props
// under React 19 — JSON.stringify then chokes on the effect instance's
// circular Object3D-like graph. Owning the instance ourselves sidesteps that.
function TransitionAberration() {
  const effect = useMemo(
    () =>
      new ChromaticAberrationEffect({
        offset: new THREE.Vector2(0, 0),
        radialModulation: false,
        modulationOffset: 0,
      }),
    []
  );

  useFrame((_, delta) => {
    const dissolve = transitionSignal.get();
    const burst = Math.sin(THREE.MathUtils.clamp(dissolve, 0, 1) * Math.PI);
    const target = burst * 0.006;
    effect.offset.x = THREE.MathUtils.damp(effect.offset.x, target, 6, delta);
    effect.offset.y = THREE.MathUtils.damp(effect.offset.y, target * 0.6, 6, delta);
  });

  return <primitive object={effect} dispose={null} />;
}

export default function Effects({ quality = "high" }: { quality?: "low" | "high" }) {
  if (quality === "low") {
    return (
      <EffectComposer multisampling={0}>
        <Vignette eskil={false} offset={0.25} darkness={0.9} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.35}
        luminanceThreshold={0.4}
        luminanceSmoothing={0.25}
        mipmapBlur
        radius={0.5}
      />
      <TransitionAberration />
      <Noise opacity={0.02} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.25} darkness={0.9} />
    </EffectComposer>
  );
}
