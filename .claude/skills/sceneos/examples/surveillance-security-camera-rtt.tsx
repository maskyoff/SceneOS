import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame, createPortal } from '@react-three/fiber';
import { OrbitControls, Center, Text } from '@react-three/drei';
import * as THREE from 'three';

// Surveillance Monitor displaying real-time offscreen sub-scene
function SurveillanceSystem() {
  const spinningMeshRef = useRef<THREE.Mesh>(null!);

  // 1. Create isolated offscreen render target and virtual camera
  const { target, virtualCamera, virtualScene } = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(512, 512, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      colorSpace: THREE.SRGBColorSpace
    });

    const virtualCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    virtualCamera.position.set(0, 3, 5);
    virtualCamera.lookAt(0, 0, 0);

    const virtualScene = new THREE.Scene();
    virtualScene.background = new THREE.Color('#020617');

    return { target, virtualCamera, virtualScene };
  }, []);

  useFrame(({ gl }, delta) => {
    // Animate target in virtual security room
    if (spinningMeshRef.current) {
      spinningMeshRef.current.rotation.x += delta;
      spinningMeshRef.current.rotation.y += delta * 1.5;
    }

    // 2. Render virtual scene into the render target
    gl.setRenderTarget(target);
    gl.render(virtualScene, virtualCamera);
    gl.setRenderTarget(null); // Reset back to screen
  });

  return (
    <>
      {/* 3. Offscreen 3D Contents */}
      {createPortal(
        <>
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 10, 5]} intensity={2.0} color="#38bdf8" />
          <mesh ref={spinningMeshRef} position={[0, 0, 0]}>
            <torusKnotGeometry args={[1, 0.35, 128, 32]} />
            <meshStandardMaterial color="#ec4899" roughness={0.2} metalness={0.8} />
          </mesh>
        </>,
        virtualScene
      )}

      {/* 4. Main World 3D Surveillance Monitor Display */}
      <group position={[0, 0, 0]}>
        {/* Monitor Frame */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[3.2, 3.2, 0.1]} />
          <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Live CRT Screen displaying the RTT texture */}
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[3, 3]} />
          <meshBasicMaterial map={target.texture} />
        </mesh>

        <Text position={[0, 1.8, 0]} fontSize={0.25} color="#38bdf8">
          LIVE SURVEILLANCE FEED (RTT)
        </Text>
      </group>
    </>
  );
}

export default function RenderTargetScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#090d16' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 2, 6], fov: 50 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <Center>
          <SurveillanceSystem />
        </Center>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
