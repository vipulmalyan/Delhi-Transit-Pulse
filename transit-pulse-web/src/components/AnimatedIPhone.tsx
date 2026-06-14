import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import IPhoneModel from "./IPhoneModel";

export default function AnimatedIPhone() {
  const groupRef =
    useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current)
      return;

    const t =
      Math.min(
        state.clock.elapsedTime /
          2.2,
        1
      );

    const eased =
      1 -
      Math.pow(1 - t, 3);

    groupRef.current.position.x =
      THREE.MathUtils.lerp(
        -8,
        0,
        eased
      );

    groupRef.current.rotation.y =
      THREE.MathUtils.lerp(
        -Math.PI / 2,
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
        -Math.PI / 2,
        0,
      ]}
      scale={0.38}
    >
      <IPhoneModel />
    </group>
  );
}