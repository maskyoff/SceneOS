import React, { useRef } from 'react';
import { Canvas, extend, useFrame, ThreeElement } from '@react-three/fiber';
import { shaderMaterial, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// 1. Define custom ShaderMaterial using Drei's shaderMaterial helper
const WaveMaterial = shaderMaterial(
  {
    uTime: 0,
    uColorStart: new THREE.Color('#00f0ff'),
    uColorEnd: new THREE.Color('#ff0077')
  },
  // Vertex Shader
  /* glsl */ `
    varying vec2 vUv;
    varying float vElevation;
    uniform float uTime;

    void main() {
      vUv = uv;
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);
      float elevation = sin(modelPosition.x * 3.0 + uTime * 2.0) * 0.2
                      * sin(modelPosition.z * 2.0 + uTime * 1.5) * 0.2;
      modelPosition.y += elevation;
      vElevation = elevation;

      vec4 viewPosition = viewMatrix * modelPosition;
      gl_Position = projectionMatrix * viewPosition;
    }
  `,
  // Fragment Shader
  /* glsl */ `
    varying vec2 vUv;
    varying float vElevation;
    uniform vec3 uColorStart;
    uniform vec3 uColorEnd;

    void main() {
      float mixStrength = (vElevation + 0.1) * 3.0;
      vec3 color = mix(uColorStart, uColorEnd, mixStrength);
      gl_FragColor = vec4(color, 1.0);
    }
  `
);

// 2. Extend into R3F's JSX catalog
extend({ WaveMaterial });

// 3. Ambient JSX Type declaration
declare module '@react-three/fiber' {
  interface ThreeElements {
    waveMaterial: ThreeElement<typeof WaveMaterial>;
  }
}

function AnimatedWavePlane() {
  const matRef = useRef<THREE.ShaderMaterial & { uTime: number }>(null!);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uTime += delta;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2.5, 0, 0]}>
      <planeGeometry args={[4, 4, 64, 64]} />
      <waveMaterial ref={matRef} wireframe={false} />
    </mesh>
  );
}

export default function CustomShaderApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#080812' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 3, 5], fov: 45 }}>
        <AnimatedWavePlane />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
