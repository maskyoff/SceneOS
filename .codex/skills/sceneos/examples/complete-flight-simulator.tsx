import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Sky, Text } from '@react-three/drei';
import * as THREE from 'three';

// 1. High Performance Zustand Store
interface FlightStore {
  speed: number;
  altitude: number;
  score: number;
  inAir: boolean;
  takeOff: () => void;
  crash: () => void;
  addScore: (pts: number) => void;
}

export const useFlightStore = create<FlightStore>()(
  subscribeWithSelector((set) => ({
    speed: 0,
    altitude: 0,
    score: 0,
    inAir: false,
    takeOff: () => set({ inAir: true, speed: 120, altitude: 500 }),
    crash: () => set({ inAir: false, speed: 0, altitude: 0 }),
    addScore: (pts) => set((s) => ({ score: s.score + pts }))
  }))
);

// 2. 2D HTML Dashboard (React subscribes cleanly via selectors)
function CockpitHUD() {
  const speed = useFlightStore((s) => s.speed);
  const altitude = useFlightStore((s) => s.altitude);
  const score = useFlightStore((s) => s.score);
  const inAir = useFlightStore((s) => s.inAir);
  const takeOff = useFlightStore((s) => s.takeOff);

  return (
    <div style={{
      position: 'absolute',
      top: 20,
      left: 20,
      color: '#22c55e',
      fontFamily: 'monospace',
      zIndex: 10,
      background: 'rgba(0,0,0,0.7)',
      padding: '16px 24px',
      borderRadius: 8,
      border: '1px solid #22c55e'
    }}>
      <h3 style={{ margin: 0 }}>FLIGHT COMPUTER HUD</h3>
      <p>STATUS: {inAir ? 'AIRBORNE' : 'GROUNDED'}</p>
      <p>SPEED: {speed} KNOTS</p>
      <p>ALTITUDE: {altitude} FT</p>
      <p>SCORE: {score}</p>
      {!inAir && (
        <button
          onClick={takeOff}
          style={{ background: '#22c55e', color: '#000', border: 'none', padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          ENGAGE THRUSTERS
        </button>
      )}
    </div>
  );
}

// 3. Airplane 3D Mesh with Transient Frame Updates
function Airplane() {
  const planeRef = useRef<THREE.Group>(null!);

  useFrame((state, delta) => {
    // Read state imperatively without triggering React re-renders!
    const { inAir } = useFlightStore.getState();

    if (inAir && planeRef.current) {
      planeRef.current.position.z -= delta * 10;
      planeRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.1;

      // Update camera follow smoothly
      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, planeRef.current.position.x, 0.05);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, planeRef.current.position.y + 3, 0.05);
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, planeRef.current.position.z + 8, 0.05);
      state.camera.lookAt(planeRef.current.position);
    }
  });

  return (
    <group ref={planeRef} position={[0, 1, 0]}>
      {/* Fuselage */}
      <mesh>
        <boxGeometry args={[1, 0.5, 4]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* Wings */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[6, 0.1, 1]} />
        <meshStandardMaterial color="#f87171" />
      </mesh>
    </group>
  );
}

export default function FlightSimulator() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <CockpitHUD />
      <Canvas dpr={[1, 2]}camera={{ position: [0, 4, 10], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 10]} intensity={1.5} />
        <Sky sunPosition={[100, 20, 100]} />
        <Airplane />
        {/* Infinite Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[1000, 1000]} />
          <meshStandardMaterial color="#15803d" />
        </mesh>
      </Canvas>
    </div>
  );
}
