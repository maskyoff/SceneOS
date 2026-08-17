import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import * as THREE from 'three';

// Procedural Neon Twisted Tube
function TwistedNeonCable() {
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3, 0, 0),
      new THREE.Vector3(-1.5, 2, 1),
      new THREE.Vector3(0, -1, -1),
      new THREE.Vector3(1.5, 2, 1),
      new THREE.Vector3(3, 0, 0)
    ]);
  }, []);

  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.15, 16, false), [curve]);

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial
        color="#0f172a"
        emissive="#00ffcc"
        emissiveIntensity={2.0}
        roughness={0.1}
      />
    </mesh>
  );
}

// Procedural Floating Dynamic Ribbon
function DynamicRibbonTrail() {
  const lineRef = useRef<THREE.Line>(null!);
  const count = 60;

  const { positions, geometry } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { positions: pos, geometry: geo };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 2;
    const newX = Math.sin(t) * 2;
    const newY = Math.cos(t * 1.5) * 1.5;
    const newZ = Math.sin(t * 0.8) * 2;

    // Shift previous points
    positions.copyWithin(3, 0, (count - 1) * 3);
    positions[0] = newX;
    positions[1] = newY;
    positions[2] = newZ;

    geometry.attributes.position.needsUpdate = true;
  });

  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: '#f43f5e', linewidth: 3 }))} />
  );
}

export default function ProceduralGeometryScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={1.5} color="#00ffcc" />
        <Center>
          <TwistedNeonCable />
          <DynamicRibbonTrail />
        </Center>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
