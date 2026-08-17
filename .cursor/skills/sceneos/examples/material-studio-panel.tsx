import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { useControls, folder, button, Leva } from 'leva';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function TunableSculpture() {
  const meshRef = useRef<THREE.Mesh>(null!);

  const { color, roughness, metalness, clearcoat, wireframe } = useControls({
    'Material Physicals': folder({
      color: '#3b82f6',
      roughness: { value: 0.15, min: 0, max: 1, step: 0.01 },
      metalness: { value: 0.85, min: 0, max: 1, step: 0.01 },
      clearcoat: { value: 1.0, min: 0, max: 1, step: 0.05 },
      wireframe: false
    }),
    'Quick Actions': folder({
      'Log Mesh Matrix': button(() => {
        if (meshRef.current) console.log(meshRef.current.matrixWorld);
      }),
      'Reset Position': button(() => {
        if (meshRef.current) meshRef.current.position.set(0, 0, 0);
      })
    })
  });

  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[1, 0.35, 128, 32]} />
      <meshPhysicalMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
        clearcoat={clearcoat}
        wireframe={wireframe}
      />
    </mesh>
  );
}

export default function MaterialStudio() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0d1117' }}>
      <Leva
        titleBar={{ title: 'Sculpture Studio', drag: true, filter: true }}
        collapsed={false}
      />
      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 4], fov: 50 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <TunableSculpture />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
