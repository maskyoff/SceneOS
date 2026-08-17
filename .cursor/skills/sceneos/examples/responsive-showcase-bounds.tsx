import React, { Suspense, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Bounds,
  Center,
  Float,
  Text,
  ContactShadows,
  OrbitControls,
  AdaptiveDpr,
  useGLTF,
  Environment
} from '@react-three/drei';
import * as THREE from 'three';

function ShowcaseObject() {
  const meshRef = useRef<THREE.Mesh>(null!);

  return (
    <group>
      <mesh ref={meshRef} castShadow receiveShadow>
        <torusKnotGeometry args={[1, 0.35, 128, 32]} />
        <meshStandardMaterial
          color="#00f0ff"
          roughness={0.15}
          metalness={0.85}
          wireframe={false}
        />
      </mesh>
    </group>
  );
}

function ResponsiveOverlayHUD() {
  const { viewport } = useThree();
  const isPortrait = viewport.aspect < 1;

  return (
    <group position={[0, -viewport.height / 2 + (isPortrait ? 0.8 : 0.6), 0]}>
      <Text
        fontSize={isPortrait ? 0.28 : 0.38}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {isPortrait ? 'MOBILE PORTRAIT • AUTO-FRAMED' : 'DESKTOP LANDSCAPE • AUTO-FRAMED'}
      </Text>
    </group>
  );
}

export default function ResponsiveShowcaseApp() {
  return (
    <div
      style={{
        width: '100%',
        height: '100dvh', // Modern dynamic viewport height for mobile safety
        background: 'radial-gradient(circle at 50% 50%, #151525 0%, #05050a 100%)',
        position: 'relative',
        touchAction: 'none' // Prevents mobile touch gesture conflicts
      }}
    >
      <Canvas
        camera={{ position: [0, 2, 8], fov: 45 }}
        dpr={[1, 2]} // Clamped DPR for battery and GPU efficiency
      >
        <color attach="background" args={['#07070e']} />
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        <AdaptiveDpr pixelated />

        <Suspense fallback={null}>
          {/*
            Bounds ensures the entire geometry composition is measured
            and framed into the camera view regardless of mobile screen width or rotation.
          */}
          <Bounds fit clip observe margin={1.25}>
            <Center top>
              <Float speed={2.5} rotationIntensity={0.8} floatIntensity={1.2}>
                <ShowcaseObject />
              </Float>
            </Center>
            <ContactShadows
              position={[0, -0.01, 0]}
              opacity={0.65}
              scale={12}
              blur={2.5}
              far={5}
              frames={1}
            />
          </Bounds>

          <ResponsiveOverlayHUD />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>
    </div>
  );
}
