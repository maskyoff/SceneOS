import React, { useRef, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  TransformControls,
  PivotControls,
  GizmoHelper,
  GizmoViewport,
  StatsGl,
  Grid,
  useHelper,
  Environment
} from '@react-three/drei';
import * as THREE from 'three';

function DirectionalLightWithHelper() {
  const lightRef = useRef<THREE.DirectionalLight>(null!);
  useHelper(lightRef, THREE.DirectionalLightHelper, 1.5, '#00f0ff');

  return (
    <directionalLight
      ref={lightRef}
      position={[6, 8, 6]}
      intensity={1.8}
      castShadow
      shadow-mapSize={[1024, 1024]}
    />
  );
}

function TransformableBox() {
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');

  return (
    <group position={[-2.5, 0, 0]}>
      <TransformControls mode={mode}>
        <mesh position={[0, 1, 0]} castShadow>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.2} metalness={0.7} />
        </mesh>
      </TransformControls>
    </group>
  );
}

function ManipulatableSphere() {
  return (
    <group position={[2.5, 0, 0]}>
      <PivotControls
        anchor={[0, 0, 0]}
        depthTest={false}
        scale={1.2}
        lineWidth={3.5}
        axisColors={['#ef4444', '#22c55e', '#3b82f6']}
      >
        <mesh position={[0, 1, 0]} castShadow>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color="#ec4899" roughness={0.15} metalness={0.85} />
        </mesh>
      </PivotControls>
    </group>
  );
}

export default function DebugStudioApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#090912', position: 'relative' }}>
      <Canvas camera={{ position: [0, 6, 10], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.4} />
        <DirectionalLightWithHelper />

        <Suspense fallback={null}>
          <TransformableBox />
          <ManipulatableSphere />

          <Grid
            infiniteGrid
            cellSize={0.5}
            cellThickness={0.6}
            cellColor="#1e293b"
            sectionSize={2.5}
            sectionThickness={1.2}
            sectionColor="#334155"
            fadeDistance={35}
            fadeStrength={1.5}
          />

          <Environment preset="city" />
        </Suspense>

        {/* Live Draw calls, Triangles, VRAM, and FPS graph */}
        <StatsGl />

        {/* Interactive orientation compass */}
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="#ffffff" />
        </GizmoHelper>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
