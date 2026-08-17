import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';

// Procedural Morphing Head with Smile and Blink targets
function ProceduralMorphHead() {
  const meshRef = useRef<THREE.Mesh>(null!);

  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 32, 32);
    const position = geo.attributes.position;

    // Create custom morph targets:
    // 1. Smile (Widen lower vertices)
    const smilePositions = [];
    // 2. Blink (Flatten top eye vertices)
    const blinkPositions = [];

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);

      // Smile deformation
      if (y < 0 && z > 0.5) {
        smilePositions.push(x * 1.3, y * 0.8, z + 0.1);
      } else {
        smilePositions.push(x, y, z);
      }

      // Blink deformation
      if (y > 0.2 && y < 0.6 && z > 0.6) {
        blinkPositions.push(x, 0.2, z);
      } else {
        blinkPositions.push(x, y, z);
      }
    }

    geo.morphAttributes.position = [
      new THREE.Float32BufferAttribute(smilePositions, 3),
      new THREE.Float32BufferAttribute(blinkPositions, 3)
    ];

    return geo;
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current && meshRef.current.morphTargetInfluences) {
      // Natural blink cycle every 3 seconds
      const isBlinking = Math.sin(state.clock.elapsedTime * 2.5) > 0.92;
      easing.damp(meshRef.current.morphTargetInfluences, 1, isBlinking ? 1.0 : 0.0, 0.04, delta);

      // Mouse tracking smile
      const smileTarget = Math.max(0, state.pointer.y);
      easing.damp(meshRef.current.morphTargetInfluences, 0, smileTarget, 0.2, delta);

      // Smooth Head Tracking toward pointer
      easing.dampE(
        meshRef.current.rotation,
        [-state.pointer.y * 0.4, state.pointer.x * 0.6, 0],
        0.2,
        delta
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      castShadow
      receiveShadow
      frustumCulled={false} // Prevents shadow from vanishing on large morphs!
    >
      <meshStandardMaterial color="#fcd34d" roughness={0.3} metalness={0.1} />
    </mesh>
  );
}

export default function MorphRigScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0f172a' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 3.5], fov: 50 }} shadows>
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <Center>
          <ProceduralMorphHead />
        </Center>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
