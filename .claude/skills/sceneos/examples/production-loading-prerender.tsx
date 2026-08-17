import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Preload,
  useProgress,
  Center,
  Float,
  MeshTransmissionMaterial,
  OrbitControls,
  Environment,
  ContactShadows
} from '@react-three/drei';
import * as THREE from 'three';

// 1. Smooth Fade-Out Loading Screen
function AnimatedLoadingScreen({ onLoaded }: { onLoaded: () => void }) {
  const { active, progress, loaded, total } = useProgress();
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    if (progress >= 100 && !active) {
      // Small buffer to allow GPU shader compilation to finish
      const timer = setTimeout(() => {
        setFaded(true);
        onLoaded();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [progress, active, onLoaded]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#07070e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: faded ? 0 : 1,
        pointerEvents: faded ? 'none' : 'auto',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div
        style={{
          fontSize: '20px',
          fontWeight: 700,
          letterSpacing: '0.15em',
          color: '#00f0ff',
          marginBottom: '20px',
          textTransform: 'uppercase'
        }}
      >
        INITIALIZING 3D ENGINE
      </div>

      <div
        style={{
          width: '280px',
          height: '4px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '999px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #00f0ff 0%, #a855f7 100%)',
            transition: 'width 0.25s ease-out'
          }}
        />
      </div>

      <div
        style={{
          color: '#888',
          fontSize: '13px',
          marginTop: '12px',
          fontVariantNumeric: 'tabular-nums'
        }}
      >
        {progress.toFixed(0)}% • {loaded} of {total} assets compiled
      </div>
    </div>
  );
}

// 2. Heavy Complex Material (Usually causes severe shader compile stutter if not preloaded)
function CrystalCore() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.4;
      meshRef.current.rotation.y += delta * 0.6;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={1}>
      <mesh ref={meshRef} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <MeshTransmissionMaterial
          backside
          samples={16}
          thickness={1.5}
          chromaticAberration={0.4}
          anisotropy={0.3}
          distortion={0.5}
          distortionScale={0.5}
          temporalDistortion={0.2}
          color="#00f0ff"
        />
      </mesh>
    </Float>
  );
}

export default function PreloadedSceneApp() {
  const [sceneReady, setSceneReady] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#07070e', position: 'relative' }}>
      <AnimatedLoadingScreen onLoaded={() => setSceneReady(true)} />

      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#07070e']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={2.0} />

        <Suspense fallback={null}>
          <Center>
            <CrystalCore />
          </Center>

          <ContactShadows
            position={[0, -2, 0]}
            opacity={0.7}
            scale={10}
            blur={2}
            far={4}
            frames={1}
          />

          <Environment preset="city" />

          {/*
            <Preload all /> executes shader warmup and compiles the heavy
            transmission material to the GPU *before* the loading overlay fades out!
          */}
          <Preload all />
        </Suspense>

        <OrbitControls makeDefault enableDamping autoRotate={sceneReady} autoRotateSpeed={1.5} />
      </Canvas>
    </div>
  );
}
