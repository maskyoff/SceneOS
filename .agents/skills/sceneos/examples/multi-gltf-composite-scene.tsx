import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  useGLTF,
  Center,
  Resize,
  Clone,
  OrbitControls,
  Environment,
  ContactShadows,
  Float
} from '@react-three/drei';
import * as THREE from 'three';

interface NormalizedModelProps {
  url: string;
  targetSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  snapToGround?: boolean;
}

/**
 * NormalizedModel automatically scales and centers any raw GLB
 * regardless of the original unit scale (meters, cm, mm) or pivot offset.
 */
export function NormalizedModel({
  url,
  targetSize = 2.0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  snapToGround = true
}: NormalizedModelProps) {
  const { scene } = useGLTF(url);

  return (
    <group position={position} rotation={rotation}>
      <Resize size={targetSize}>
        <Center top={false} bottom={snapToGround} disableZ={false} disableX={false}>
          <Clone object={scene} castShadow receiveShadow />
        </Center>
      </Resize>
    </group>
  );
}

function SceneComposition() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0001}
      />

      <Suspense fallback={null}>
        {/* Environment Model 1 (e.g. Pedestal or Room) */}
        <NormalizedModel
          url="/models/environment_room.glb"
          targetSize={8.0}
          position={[0, 0, 0]}
          snapToGround={true}
        />

        {/* Hero Character Model 2 (Auto-scaled to exactly 2.2m tall and placed in the center) */}
        <NormalizedModel
          url="/models/hero_character.glb"
          targetSize={2.2}
          position={[0, 0, 0]}
          snapToGround={true}
        />

        {/* Floating Secondary Prop Model 3 (Auto-scaled to 0.7m and floating beside the hero) */}
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
          <NormalizedModel
            url="/models/cyber_drone.glb"
            targetSize={0.7}
            position={[1.8, 1.5, 0.5]}
            snapToGround={false}
          />
        </Float>

        {/* Ground Contact Shadows */}
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.7}
          scale={10}
          blur={2}
          far={4}
          frames={1}
        />

        <Environment preset="city" />
      </Suspense>
    </>
  );
}

export default function MultiGLTFCompositeApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#0a0a14' }}>
      <Canvas
        shadows
        camera={{ position: [0, 3, 6], fov: 45 }}
        dpr={[1, 2]}
      >
        <SceneComposition />
        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
    </div>
  );
}
