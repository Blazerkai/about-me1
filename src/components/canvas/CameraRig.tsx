"use client";
/* eslint-disable react-hooks/immutability, react-hooks/purity --
   useFrame runs in R3F's render loop outside React's render phase, so
   mutating the camera object here (the standard R3F pattern) is expected
   and does not conflict with React's purity rules for component render. */

import { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { scrollSignal, pointerSignal, transitionSignal } from "@/lib/scrollProgress";

const path = [
  new THREE.Vector3(0, 0, 5.2),
  new THREE.Vector3(0.6, -0.15, 4.3),
  new THREE.Vector3(-0.5, 0.25, 3.4),
  new THREE.Vector3(0.4, -0.3, 3.9),
  new THREE.Vector3(-0.3, 0.15, 4.6),
  new THREE.Vector3(0, 0.05, 3.1),
];
const curve = new THREE.CatmullRomCurve3(path, false, "catmullrom", 0.5);

export default function CameraRig() {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3());
  const current = useRef(new THREE.Vector3(0, 0, 5.2));

  useFrame((_, delta) => {
    const { progress } = scrollSignal.get();
    const pointer = pointerSignal.get();
    const dissolve = transitionSignal.get();

    pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 4, delta);
    pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 4, delta);

    const point = curve.getPoint(THREE.MathUtils.clamp(progress, 0, 1));
    current.current.lerp(point, 1 - Math.pow(0.001, delta));

    // During the Hero -> Work seam the camera drives straight through the
    // dissolving core, an eased push-in rather than a linear one so the
    // "passing through geometry" moment has weight and doesn't feel robotic.
    const punchThrough = THREE.MathUtils.smoothstep(dissolve, 0, 1) ** 1.6 * 3.4;

    // Position follows the scroll path only. Pointer reactivity comes from
    // panning the look-at target instead of translating the camera — a
    // bounded "look around" rotation that can never push the subject off
    // frame, unlike translating the camera toward the pointer (which, when
    // combined with re-aiming at that same point, either cancels itself out
    // or — if aimed elsewhere — can swing near-camera geometry out of view
    // entirely).
    camera.position.x = THREE.MathUtils.damp(camera.position.x, current.current.x, 3.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, current.current.y, 3.5, delta);
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      current.current.z - punchThrough,
      3,
      delta
    );

    const panTarget = new THREE.Vector3(
      current.current.x + pointer.x * 1.1,
      current.current.y + pointer.y * 0.75,
      current.current.z - 3
    );
    lookTarget.current.lerp(panTarget, 0.045);

    // Subtle roll tied to pointer.x reads as the camera "leaning" into the
    // cursor, layered on top of the look-around pan above.
    const roll = pointer.x * 0.05;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(lookTarget.current);
  });

  return null;
}
