import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import IPhoneModel from "./IPhoneModel";

export default function AnimatedIPhone() {
  const groupRef =
    useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;

    const duration = 5;

    const progress = Math.min(
      state.clock.elapsedTime /
        duration,
      1
    );

    // Smooth cinematic easing
    const eased =
      1 -
      Math.pow(
        1 - progress,
        4
      );

    // Slide in from left
    groupRef.current.position.x =
      THREE.MathUtils.lerp(
        -8,
        0,
        eased
      );

    // Rotate from BACK -> FRONT
    groupRef.current.rotation.y =
      THREE.MathUtils.lerp(
        Math.PI,
        0,
        eased
      );

  });

  return (
    <group
      ref={groupRef}
      position={[-8, 0, 0]}
      rotation={[
        0,
        Math.PI,
        0,
      ]}
      scale={0.38}
    >
      <IPhoneModel />
    </group>
  );
}