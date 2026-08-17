import React, { useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame } from '@react-three/fiber';
import { OrbitControls, Bvh } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveMesh({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  // Smooth rotation animation directly mutating Three.js ref
  useFrame((_, delta) => {
    meshRef.current.rotation.y += delta * (hovered ? 2.5 : 0.8);
    meshRef.current.scale.lerp(
      new THREE.Vector3(active ? 1.4 : hovered ? 1.15 : 1.0, active ? 1.4 : hovered ? 1.15 : 1.0, active ? 1.4 : hovered ? 1.15 : 1.0),
      0.1
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    // stopPropagation prevents clicks from falling through to objects behind
    e.stopPropagation();
    setActive(!active);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      castShadow
    >
      <boxGeometry args={[1.2, 1.2, 1.2]} />
      <meshStandardMaterial
        color={hovered ? '#ff0077' : color}
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  );
}

export default function PointerEventsApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#0a0a14' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 5], fov: 45 }}
        onPointerMissed={() => {
          // Triggered when clicking empty space
          console.log('Clicked outside any mesh!');
        }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow />

        {/* BVH acceleration structures speed up complex raycasts */}
        <Bvh firstHitOnly>
          <InteractiveMesh position={[-1.5, 0, 0]} color="#00f0ff" />
          <InteractiveMesh position={[1.5, 0, 0]} color="#34d399" />
        </Bvh>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
