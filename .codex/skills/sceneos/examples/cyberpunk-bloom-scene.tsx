import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ChromaticAberration,
  Selection,
  Select,
  Outline
} from '@react-three/postprocessing';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export default function CyberpunkBloomScene() {
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#050508' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 5], fov: 50 }}>
        <ambientLight intensity={0.2} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#00ffcc" />

        <Selection>
          {/* Glowing Neon Core */}
          <Select enabled={hovered}>
            <mesh
              position={[0, 0, 0]}
              onPointerOver={() => setHovered(true)}
              onPointerOut={() => setHovered(false)}
            >
              <torusGeometry args={[1, 0.25, 32, 64]} />
              <meshStandardMaterial
                color="#000000"
                emissive="#00ffcc"
                emissiveIntensity={hovered ? 4.0 : 2.0}
                roughness={0.1}
              />
            </mesh>
          </Select>

          {/* Background Pillar */}
          <mesh position={[2, 0, -2]}>
            <cylinderGeometry args={[0.3, 0.3, 4, 32]} />
            <meshStandardMaterial color="#1e1e2f" emissive="#ff007f" emissiveIntensity={1.5} />
          </mesh>

          {/* Single Combined Shader Pass */}
          <EffectComposer multisampling={4} disableNormalPass>
            <Outline edgeStrength={50} visibleEdgeColor={0x00ffcc} hiddenEdgeColor={0x004433} />
            <Bloom
              luminanceThreshold={1.0}
              luminanceSmoothing={0.9}
              intensity={1.5}
              mipmapBlur
            />
            <ChromaticAberration
              offset={new THREE.Vector2(0.002, 0.002)}
              radialModulation
              modulationOffset={0.5}
            />
            <Noise opacity={0.04} />
            <Vignette offset={0.2} darkness={1.1} />
          </EffectComposer>
        </Selection>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
