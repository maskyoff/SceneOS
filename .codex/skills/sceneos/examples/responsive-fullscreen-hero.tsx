import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Procedural wave mesh using vertex displacement
function WaveMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { pointer } = useThree();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    // Delta-independent smooth animation
    meshRef.current.rotation.z += delta * 0.2;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, pointer.y * 0.5, 0.05);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, pointer.x * 0.5, 0.05);
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        console.log('Clicked 3D point:', e.point);
      }}
    >
      <torusKnotGeometry args={[1.5, 0.4, 128, 32]} />
      <meshStandardMaterial
        color="#1f2937"
        emissive="#3b82f6"
        emissiveIntensity={0.6}
        roughness={0.2}
        metalness={0.8}
        wireframe={false}
      />
    </mesh>
  );
}

export default function ResponsiveHero() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#090d16', position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50, near: 0.1, far: 100 }}
        dpr={[1, 2]} // Performance clamp
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        shadows="soft"
      >
        <color attach="background" args={['#090d16']} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
        <pointLight position={[-5, -5, -2]} intensity={2.0} color="#ec4899" />

        <Suspense fallback={null}>
          <WaveMesh />
        </Suspense>
      </Canvas>
    </div>
  );
}
