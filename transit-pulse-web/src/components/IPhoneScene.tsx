import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import AnimatedIPhone from "./AnimatedIPhone";

export default function IPhoneScene() {
  return (
    <Canvas
      camera={{
        position: [0, 0, 16],
        fov: 32,
      }}
    >
      <Environment preset="city" />

      <ambientLight intensity={0.7} />

      <directionalLight
        position={[5, 8, 5]}
        intensity={2}
      />

      <AnimatedIPhone />
    </Canvas>
  );
}