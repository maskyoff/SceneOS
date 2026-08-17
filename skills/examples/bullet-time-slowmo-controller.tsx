import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

function BulletTimeScene({ isSlowMo }: { isSlowMo: boolean }) {
  const cubeGroupRef = useRef<THREE.Group>(null!);
  const orbitAngle = useRef(0);

  useFrame(({ camera }, delta) => {
    // 1. Calculate timeScale (0.08 in slowmo, 1.0 normal)
    const timeScale = isSlowMo ? 0.08 : 1.0;
    const scaledDelta = delta * timeScale;

    // 2. Rotate debris with scaled time
    if (cubeGroupRef.current) {
      cubeGroupRef.current.rotation.y += scaledDelta * 2;
      cubeGroupRef.current.children.forEach((child, i) => {
        child.rotation.x += scaledDelta * (1 + i * 0.2);
      });
    }

    // 3. Fast Bullet-Time Camera Arc (Moves fast around slowed scene!)
    if (isSlowMo) {
      orbitAngle.current += delta * 1.5; // Real-time camera sweep!
      camera.position.x = Math.sin(orbitAngle.current) * 6;
      camera.position.z = Math.cos(orbitAngle.current) * 6;
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={cubeGroupRef}>
      {/* Central Hero Crystal */}
      <mesh position={[0, 0, 0]}>
        <octahedronGeometry args={[1]} />
        <meshStandardMaterial color="#ec4899" roughness={0.1} metalness={0.9} emissive="#f43f5e" emissiveIntensity={0.5} />
      </mesh>

      {/* Orbiting Debris */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const radius = 2.5 + Math.sin(i) * 0.5;
        return (
          <mesh key={i} position={[Math.cos(angle) * radius, (i % 3) - 1, Math.sin(angle) * radius]}>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshStandardMaterial color="#38bdf8" />
          </mesh>
        );
      })}
    </group>
  );
}

export default function BulletTimeApp() {
  const [slowMo, setSlowMo] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#090d16', position: 'relative' }}>
      <button
        onClick={() => setSlowMo(!slowMo)}
        style={{
          position: 'absolute',
          top: 30,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          padding: '12px 24px',
          background: slowMo ? '#ec4899' : '#38bdf8',
          color: '#000',
          border: 'none',
          borderRadius: 30,
          fontWeight: 'bold',
          cursor: 'pointer'
        }}
      >
        {slowMo ? '⚡ RESUME NORMAL SPEED' : '⏱️ TRIGGER BULLET-TIME'}
      </button>

      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 6], fov: 50 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <BulletTimeScene isSlowMo={slowMo} />
        {!slowMo && <OrbitControls makeDefault />}
      </Canvas>
    </div>
  );
}
