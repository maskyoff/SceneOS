import React, { useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Physics,
  RigidBody,
  useRevoluteJoint,
  RapierRigidBody
} from '@react-three/rapier';

function Flipper({ position, isLeft }: { position: [number, number, number]; isLeft: boolean }) {
  const baseRef = useRef<RapierRigidBody>(null!);
  const flipperRef = useRef<RapierRigidBody>(null!);

  useRevoluteJoint(baseRef, flipperRef, [
    [0, 0, 0],
    [isLeft ? 0.8 : -0.8, 0, 0],
    [0, 1, 0]
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const code = isLeft ? 'KeyZ' : 'Slash';
      if (e.code === code && flipperRef.current) {
        flipperRef.current.applyTorqueImpulse({ x: 0, y: isLeft ? 40 : -40, z: 0 }, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLeft]);

  return (
    <group position={position}>
      <RigidBody ref={baseRef} type="fixed" />
      <RigidBody ref={flipperRef} restitution={0.8}>
        <mesh>
          <boxGeometry args={[1.6, 0.4, 0.2]} />
          <meshStandardMaterial color={isLeft ? 'lime' : 'orange'} />
        </mesh>
      </RigidBody>
    </group>
  );
}

export default function PinballGame() {
  return (
    <Canvas dpr={[1, 2]}camera={{ position: [0, 15, 10], fov: 45 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 15, 5]} castShadow />

      <Physics gravity={[0, -10, 5]}>
        {/* Flippers */}
        <Flipper position={[-1.5, 0, 4]} isLeft={true} />
        <Flipper position={[1.5, 0, 4]} isLeft={false} />

        {/* Pinball */}
        <RigidBody position={[0, 1, -4]} restitution={0.9} colliders="ball">
          <mesh>
            <sphereGeometry args={[0.3, 32, 32]} />
            <meshStandardMaterial color="silver" metalness={0.9} roughness={0.1} />
          </mesh>
        </RigidBody>

        {/* Table Board */}
        <RigidBody type="fixed" position={[0, -0.2, 0]}>
          <mesh>
            <boxGeometry args={[8, 0.4, 14]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </RigidBody>
      </Physics>
    </Canvas>
  );
}
