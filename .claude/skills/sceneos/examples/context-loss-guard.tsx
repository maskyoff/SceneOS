import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function HeroMesh() {
  return (
    <mesh>
      <torusKnotGeometry args={[1, 0.35, 128, 32]} />
      <meshStandardMaterial color="#3b82f6" roughness={0.2} metalness={0.8} />
    </mesh>
  );
}

export default function SafeContextScene() {
  const [isRestoring, setIsRestoring] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617', position: 'relative' }}>
      {isRestoring && (
        <div style={{
          position: 'absolute',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 20,
          background: 'rgba(239, 68, 68, 0.9)',
          color: 'white',
          padding: '8px 16px',
          borderRadius: 8,
          fontWeight: 'bold'
        }}>
          ⚠️ GPU Context Lost. Restoring WebGL Pipeline...
        </div>
      )}

      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 5], fov: 50 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault(); // Enable automatic browser recovery
            console.warn('WebGL context lost!');
            setIsRestoring(true);
          });

          gl.domElement.addEventListener('webglcontextrestored', () => {
            console.log('WebGL context restored!');
            setIsRestoring(false);
          });
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <HeroMesh />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
