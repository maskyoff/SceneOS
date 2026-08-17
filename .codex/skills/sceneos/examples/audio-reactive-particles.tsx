import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as random from 'maath/random';
import { easing } from 'maath';
import * as THREE from 'three';

function ParticleSphere() {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 4000;

  const positions = useMemo(() => {
    const buffer = new Float32Array(count * 3);
    random.inSphere(buffer, { radius: 3 });
    return buffer;
  }, [count]);

  useFrame((state, delta) => {
    // Frame-rate independent rotation and pointer tracking with damp
    pointsRef.current.rotation.x += delta * 0.1;
    pointsRef.current.rotation.y += delta * 0.15;

    easing.damp3(
      pointsRef.current.position,
      [state.pointer.x * 1.5, state.pointer.y * 1.5, 0],
      0.3,
      delta
    );

    // Color pulse
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    const targetColor = state.pointer.x > 0 ? '#38bdf8' : '#ec4899';
    easing.dampC(mat.color, targetColor, 0.25, delta);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#38bdf8"
        sizeAttenuation
        depthWrite={false}
        transparent
        opacity={0.8}
      />
    </points>
  );
}

export default function AudioParticlesApp() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#030712' }}>
      <Canvas camera={{ position: [0, 0, 7], fov: 60 }} dpr={[1, 2]}>
        <ParticleSphere />
      </Canvas>
    </div>
  );
}
