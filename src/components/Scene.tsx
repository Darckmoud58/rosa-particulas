import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { Rose } from "./Rose";

type Props = {
  bloom: number;
  density: number;
};

export function Scene({ bloom, density }: Props) {
  return (
    <div className="canvas-wrap">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0.35, 0.55, 3.1], fov: 38, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#05070a");
        }}
      >
        <color attach="background" args={["#05070a"]} />
        <fog attach="fog" args={["#05070a", 4.5, 11]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 2]} intensity={1.1} color="#ffe8ee" />
        <directionalLight position={[-2, 1, -3]} intensity={0.35} color="#6aa0ff" />
        <Suspense fallback={null}>
          <Rose bloom={bloom} density={density} />
          <Environment preset="night" />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minDistance={1.8}
          maxDistance={5.5}
          minPolarAngle={0.6}
          maxPolarAngle={1.55}
          autoRotate
          autoRotateSpeed={0.35}
          target={[0, 0.25, 0]}
        />
      </Canvas>
    </div>
  );
}
