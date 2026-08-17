import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function PhysicsSimulationPass() {
  const meshRef = useRef<THREE.Mesh>(null!);

  // Render Priority 1: Executes physics calculations FIRST before rendering
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.position.y = Math.sin(time * 2) * 0.5 + 1;
    meshRef.current.rotation.x += delta * 0.5;
  }, 1);

  return (
    <mesh ref={meshRef} castShadow>
      <sphereGeometry args={[0.8, 32, 32]} />
      <meshStandardMaterial color="#00f0ff" roughness={0.2} metalness={0.8} />
    </mesh>
  );
}

function ManualRenderPass() {
  const { gl, scene, camera } = useThree();

  // Negative Priority (-1): Disables automatic default render and gives full control
  useFrame(() => {
    gl.render(scene, camera);
  }, -1);

  return null;
}

export default function LifecycleApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#0a0a14' }}>
      <Canvas dpr={[1, 2]}shadows camera={{ position: [0, 3, 6], fov: 45 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />

        <PhysicsSimulationPass />
        <ManualRenderPass />

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
