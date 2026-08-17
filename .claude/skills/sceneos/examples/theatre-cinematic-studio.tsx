import React, { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { getProject } from '@theatre/core';
import studio from '@theatre/studio';
import { SheetProvider, editable as e, PerspectiveCamera } from '@theatre/r3f';
import { ContactShadows, Environment } from '@react-three/drei';

// 1. Initialize Visual Studio GUI in Development only
if (process.env.NODE_ENV === 'development') {
  studio.initialize();
}

// 2. Create Project & Animation Sheet
const project = getProject('ShowcaseProject');
const sheet = project.sheet('HeroAnimation');

function CinematicScene() {
  useEffect(() => {
    // Auto-play the timeline once loaded
    project.ready.then(() => {
      sheet.sequence.play({ iterationCount: Infinity });
    });
  }, []);

  return (
    <>
      {/* Theatre.js animatable camera */}
      <PerspectiveCamera
        theatreKey="CinematicCamera"
        makeDefault
        position={[0, 4, 10]}
        fov={45}
      />

      <ambientLight intensity={0.4} />

      {/* Theatre.js animatable key light */}
      <e.directionalLight
        theatreKey="StudioLight"
        position={[8, 12, 8]}
        intensity={2.0}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Theatre.js animatable 3D Hero Mesh */}
      <Suspense fallback={null}>
        <e.group theatreKey="HeroGroup" position={[0, 1, 0]}>
          <mesh castShadow receiveShadow>
            <icosahedronGeometry args={[1.5, 0]} />
            <meshStandardMaterial
              color="#00f0ff"
              roughness={0.15}
              metalness={0.85}
            />
          </mesh>
        </e.group>

        <ContactShadows
          position={[0, -0.01, 0]}
          opacity={0.65}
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

export default function TheatreStudioApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#07070e', position: 'relative' }}>
      <Canvas dpr={[1, 2]}shadows>
        <SheetProvider sheet={sheet}>
          <CinematicScene />
        </SheetProvider>
      </Canvas>
    </div>
  );
}
