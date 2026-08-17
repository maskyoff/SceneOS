import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import * as THREE from 'three';

function FresnelEnergySphere() {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const shader = useMemo(() => {
    return {
      uniforms: {
        uTime: { value: 0 },
        uFresnelColor: { value: new THREE.Color('#38bdf8') },
        uCoreColor: { value: new THREE.Color('#0f172a') }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uFresnelColor;
        uniform vec3 uCoreColor;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
          vec3 color = mix(uCoreColor, uFresnelColor, fresnel);
          gl_FragColor = vec4(color, 1.0);
        }
      `
    };
  }, []);

  useFrame((state) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh position={[0, 0, 0]}>
      <torusKnotGeometry args={[1, 0.35, 128, 32]} />
      <shaderMaterial ref={matRef} {...shader} />
    </mesh>
  );
}

export default function ShadersScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#030712' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 4], fov: 50 }}>
        <Center>
          <FresnelEnergySphere />
        </Center>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
