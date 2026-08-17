import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ScrollControls, useScroll, Environment, Text } from '@react-three/drei';
import * as THREE from 'three';

function SplineCameraRig() {
  const scroll = useScroll();

  // Closed cinematic roller-coaster loop curve
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3, 10),
      new THREE.Vector3(8, 2, 4),
      new THREE.Vector3(6, 6, -6),
      new THREE.Vector3(-6, 4, -4),
      new THREE.Vector3(-4, 1, 6),
      new THREE.Vector3(0, 3, 10)
    ], true);
  }, []);

  useFrame(({ camera }) => {
    // scroll.offset: 0 to 1 as user scrolls
    const t = scroll.offset;
    const pos = curve.getPointAt(t);
    const lookAtPos = curve.getPointAt((t + 0.03) % 1);

    camera.position.copy(pos);
    camera.lookAt(lookAtPos);
  });

  return null;
}

function Landmark({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position}>
      <mesh>
        <dodecahedronGeometry args={[1]} />
        <meshStandardMaterial color={color} roughness={0.2} metalness={0.8} />
      </mesh>
      <Text position={[0, 1.8, 0]} fontSize={0.4} color="white" anchorX="center">
        {label}
      </Text>
    </group>
  );
}

export default function SplineTourScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 3, 10], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 15, 10]} intensity={1.5} />
        <Environment preset="night" />

        <ScrollControls pages={4} damping={0.2}>
          <SplineCameraRig />

          <Landmark position={[0, 1, 0]} label="CHAPTER 1: ORIGIN" color="#3b82f6" />
          <Landmark position={[6, 3, -2]} label="CHAPTER 2: EVOLUTION" color="#ec4899" />
          <Landmark position={[-4, 2, -4]} label="CHAPTER 3: HORIZON" color="#10b981" />
        </ScrollControls>
      </Canvas>
    </div>
  );
}
