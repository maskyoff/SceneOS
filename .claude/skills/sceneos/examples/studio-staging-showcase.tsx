import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Stage,
  Environment,
  ContactShadows,
  Float,
  Sparkles,
  OrbitControls,
  Backdrop
} from '@react-three/drei';

function HeroModel() {
  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.7}>
      <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color="#00f0ff"
          roughness={0.1}
          metalness={0.9}
          clearcoat={1.0}
          clearcoatRoughness={0.1}
        />
      </mesh>
    </Float>
  );
}

export default function StagingShowcaseApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#090912' }}>
      <Canvas shadows camera={{ position: [0, 2, 6], fov: 45 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          {/* Zero-config studio stage with auto-centering, key/fill lights, and soft contact shadows */}
          <Stage
            environment="city"
            intensity={0.6}
            preset="rembrandt"
            shadows={{ type: 'contact', opacity: 0.75, blur: 2 }}
            adjustCamera={1.2}
          >
            <HeroModel />
          </Stage>

          {/* Ambient particle sparkles floating in 3D space */}
          <Sparkles count={40} scale={6} size={3} speed={0.4} color="#00f0ff" />
        </Suspense>

        <OrbitControls makeDefault autoRotate autoRotateSpeed={1.0} enableZoom={false} />
      </Canvas>
    </div>
  );
}
