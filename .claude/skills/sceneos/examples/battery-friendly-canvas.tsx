import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';

// 1. Static reusable scratch variables (Zero heap memory allocation)
const _targetPos = new THREE.Vector3();
const _targetRot = new THREE.Euler();

function OptimizedMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    // Reuse scratch variable directly
    _targetPos.set(0, Math.sin(state.clock.elapsedTime * 2) * 0.5, 0);
    meshRef.current.position.copy(_targetPos);
    meshRef.current.rotation.y += delta * 0.5;
  });

  return (
    <mesh ref={meshRef}>
      <dodecahedronGeometry args={[1]} />
      <meshStandardMaterial color="#3b82f6" roughness={0.3} />
    </mesh>
  );
}

export default function BatteryFriendlyScene() {
  const [active, setActive] = useState(true);

  // Pause rendering completely when tab is backgrounded
  useEffect(() => {
    const handleVis = () => setActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#090d16' }}>
      <Canvas
        camera={{ position: [0, 2, 5], fov: 50 }}
        dpr={[1, 1.5]} // Mobile friendly DPR clamp
        frameloop={active ? 'always' : 'never'}
        gl={{ powerPreference: 'low-power' }}
      >
        <AdaptiveDpr pixelated />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <OptimizedMesh />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
