import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Physics,
  RigidBody,
  CapsuleCollider,
  RapierRigidBody
} from '@react-three/rapier';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function Player() {
  const rigidBodyRef = useRef<RapierRigidBody>(null!);
  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.code] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (!rigidBodyRef.current) return;

    const speed = 7;
    const dir = new THREE.Vector3();

    if (keys.current['KeyW'] || keys.current['ArrowUp']) dir.z -= 1;
    if (keys.current['KeyS'] || keys.current['ArrowDown']) dir.z += 1;
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) dir.x -= 1;
    if (keys.current['KeyD'] || keys.current['ArrowRight']) dir.x += 1;

    dir.normalize().multiplyScalar(speed);

    // Jump
    const currentVel = rigidBodyRef.current.linvel();
    let yVel = currentVel.y;
    if (keys.current['Space'] && Math.abs(currentVel.y) < 0.05) {
      yVel = 6;
    }

    rigidBodyRef.current.setLinvel({ x: dir.x, y: yVel, z: dir.z }, true);

    // Smooth camera follow
    const pos = rigidBodyRef.current.translation();
    state.camera.position.lerp(new THREE.Vector3(pos.x, pos.y + 4, pos.z + 8), 0.1);
    state.camera.lookAt(pos.x, pos.y + 1, pos.z);
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      position={[0, 2, 0]}
      enabledRotations={[false, false, false]} // Lock tipping over
      friction={0.2}
    >
      <CapsuleCollider args={[0.5, 0.4]} />
      <mesh castShadow>
        <capsuleGeometry args={[0.4, 1, 8, 16]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
    </RigidBody>
  );
}

export default function ThirdPersonScene() {
  return (
    <Canvas dpr={[1, 2]}camera={{ position: [0, 5, 10], fov: 50 }} shadows>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 15, 5]} intensity={1.5} castShadow />

      <Physics gravity={[0, -14, 0]}>
        <Player />

        {/* Dynamic Obstacle Boxes */}
        {Array.from({ length: 8 }).map((_, i) => (
          <RigidBody key={i} position={[(i - 4) * 2, 1, -5]}>
            <mesh castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#ec4899" />
            </mesh>
          </RigidBody>
        ))}

        {/* Ground */}
        <RigidBody type="fixed" position={[0, -0.5, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[40, 1, 40]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>
        </RigidBody>
      </Physics>
    </Canvas>
  );
}
