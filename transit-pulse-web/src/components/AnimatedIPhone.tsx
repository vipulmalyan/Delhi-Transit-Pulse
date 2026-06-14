import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import IPhoneModel from "./IPhoneModel";

export default function AnimatedIPhone() {
  const groupRef =
    useRef<THREE.Group>(null);

  const isMobile =
    typeof window !== "undefined" &&
    window.innerWidth < 768;

  useFrame((state) => {
    if (!groupRef.current) return;

    const duration = 3;

    const progress = Math.min(
      state.clock.elapsedTime /
        duration,
      1
    );

    const eased =
      1 -
      Math.pow(
        1 - progress,
        4
      );

    if (isMobile) {
      groupRef.current.position.y =
        THREE.MathUtils.lerp(
          8,
          0,
          eased
        );

      groupRef.current.rotation.x =
        THREE.MathUtils.lerp(
          -0.5,
          0,
          eased
        );
    } else {
      groupRef.current.position.x =
        THREE.MathUtils.lerp(
          -8,
          0,
          eased
        );

      groupRef.current.rotation.y =
        THREE.MathUtils.lerp(
          Math.PI,
          0,
          eased
        );
    }
  });

  return (
    <group
      ref={groupRef}
      position={
        isMobile
          ? [0, 8, 0]
          : [-8, 0, 0]
      }
      rotation={
        isMobile
          ? [0, 0, 0]
          : [0, Math.PI, 0]
      }
      scale={
        isMobile
          ? 0.5
          : 0.38
      }
    >
      <IPhoneModel />
    </group>
  );
}