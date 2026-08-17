import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

// Layered Jar with Interior Gem and Outer Glass Shell
function GlassJarWithGem() {
  return (
    <group position={[0, 0, 0]}>
      {/* 1. Interior Solid Mesh (renderOrder = 0) */}
      <mesh renderOrder={0}>
        <dodecahedronGeometry args={[0.5]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* 2. Outer Transparent Glass Cylinder (renderOrder = 1, depthWrite = false) */}
      <mesh renderOrder={1}>
        <cylinderGeometry args={[0.8, 0.8, 2, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={0.95}
          opacity={1}
          transparent={true}
          roughness={0.05}
          ior={1.5}
          depthWrite={false} // Crucial: prevents glass from occluding the interior gem
        />
      </mesh>
    </group>
  );
}

// Alpha-Tested Foliage (Zero sorting artifacts)
function CutoutFoliage() {
  return (
    <mesh position={[2, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
      <planeGeometry args={[2, 2]} />
      <meshStandardMaterial
        color="#22c55e"
        alphaTest={0.5} // Binary discard: no sorting bugs!
        depthWrite={true}
        transparent={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function TransparencyScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a10' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <Environment preset="city" />

        <GlassJarWithGem />
        <CutoutFoliage />

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
