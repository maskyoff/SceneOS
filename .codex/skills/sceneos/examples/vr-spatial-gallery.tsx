import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { VRButton, XR, Controllers, Hands, Interactive, RayGrab, useXR } from '@react-three/xr';
import { Text } from '@react-three/drei';

function VRGrabbableArtifact({ position, color }: { position: [number, number, number]; color: string }) {
  const [active, setActive] = useState(false);

  return (
    <RayGrab>
      <Interactive onSelect={() => setActive(!active)}>
        <mesh position={position} scale={active ? 1.3 : 1}>
          <dodecahedronGeometry args={[0.25]} />
          <meshStandardMaterial color={active ? 'gold' : color} roughness={0.2} metalness={0.8} />
        </mesh>
      </Interactive>
    </RayGrab>
  );
}

function TeleportGround() {
  const { player } = useXR();

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(e) => {
        if (player && e.point) player.position.set(e.point.x, 0, e.point.z);
      }}
    >
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#111" />
    </mesh>
  );
}

export default function VRSpatialGallery() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000' }}>
      <VRButton />
      <Canvas dpr={[1, 2]}camera={{ position: [0, 1.6, 3], fov: 60 }}>
        <XR>
          <ambientLight intensity={0.5} />
          <pointLight position={[0, 4, 0]} intensity={2.0} />

          <Controllers />
          <Hands />

          <Text position={[0, 2.5, -2]} fontSize={0.3} color="white" anchorX="center">
            SPATIAL VR GALLERY
          </Text>

          {/* Interactive Floating 6-DOF Grab Items */}
          <VRGrabbableArtifact position={[-1, 1.2, -1.5]} color="#3b82f6" />
          <VRGrabbableArtifact position={[0, 1.2, -1.5]} color="#ec4899" />
          <VRGrabbableArtifact position={[1, 1.2, -1.5]} color="#10b981" />

          <TeleportGround />
        </XR>
      </Canvas>
    </div>
  );
}
