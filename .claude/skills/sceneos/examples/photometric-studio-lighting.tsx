import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function StudioSubject() {
  return (
    <mesh castShadow receiveShadow position={[0, 1, 0]}>
      <torusKnotGeometry args={[1, 0.35, 128, 32]} />
      <meshStandardMaterial
        color="#3b82f6"
        roughness={0.15}
        metalness={0.85}
      />
    </mesh>
  );
}

export default function PhotometricStudioScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0d14' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 3, 6], fov: 45 }}
        shadows="soft"
        gl={{
          antialias: true,
          toneMapping: THREE.AgXToneMapping, // Preserves dynamic range in highlights
          toneMappingExposure: 1.1
        }}
      >
        {/* Pro 3-Point Light Rig */}
        {/* 1. Key Light */}
        <directionalLight
          position={[5, 8, 4]}
          intensity={2.0}
          color="#fff4e0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={20}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={3}
          shadow-bias={-0.0001}
          shadow-normalBias={0.05}
        />

        {/* 2. Fill Light */}
        <directionalLight position={[-6, 3, 2]} intensity={0.4} color="#93c5fd" />

        {/* 3. Rim / Accent Backlight */}
        <spotLight
          position={[0, 6, -5]}
          intensity={3.5}
          color="#38bdf8"
          angle={Math.PI / 4}
          penumbra={0.4}
        />

        <ambientLight intensity={0.15} />

        <StudioSubject />

        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.7}
          scale={10}
          blur={2.5}
          far={3}
          frames={1}
        />

        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
    </div>
  );
}
