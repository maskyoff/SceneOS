import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Stage,
  PresentationControls,
  MeshTransmissionMaterial,
  Html,
  Text,
  Center
} from '@react-three/drei';

function GlassProduct({ color }: { color: string }) {
  return (
    <Center top>
      <mesh castShadow receiveShadow>
        <torusKnotGeometry args={[1, 0.35, 128, 32]} />
        <MeshTransmissionMaterial
          color={color}
          transmission={0.98}
          roughness={0.12}
          thickness={0.6}
          ior={1.52}
          chromaticAberration={0.06}
          anisotropy={0.2}
          distortion={0.1}
          distortionScale={0.3}
          temporalDistortion={0.05}
          attenuationColor="#60a5fa"
          attenuationDistance={0.5}
        />
      </mesh>
    </Center>
  );
}

export default function LuxuryConfigurator() {
  const [productColor, setProductColor] = useState('#ffffff');
  const colors = ['#ffffff', '#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#8b5cf6'];

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0f', position: 'relative' }}>
      {/* 2D HTML UI Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 30,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        display: 'flex',
        gap: 12,
        background: 'rgba(255,255,255,0.08)',
        padding: '10px 18px',
        borderRadius: 30,
        backdropFilter: 'blur(10px)'
      }}>
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => setProductColor(c)}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: c,
              border: productColor === c ? '2px solid white' : '2px solid transparent',
              cursor: 'pointer'
            }}
          />
        ))}
      </div>

      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 4], fov: 45 }}>
        <Suspense fallback={<Html center><span style={{ color: 'white' }}>Loading Studio...</span></Html>}>
          <PresentationControls
            global
            snap
            speed={1.5}
            zoom={1.2}
            polar={[-Math.PI / 4, Math.PI / 4]}
            azimuth={[-Math.PI / 3, Math.PI / 3]}
          >
            <Stage
              intensity={0.6}
              environment="city"
              preset="rembrandt"
              shadows={{ type: 'contact', opacity: 0.6, blur: 2 }}
            >
              <GlassProduct color={productColor} />
            </Stage>
          </PresentationControls>

          <Text position={[0, 2.2, 0]} fontSize={0.35} color="#ffffff" letterSpacing={0.1}>
            ANTIGRAVITY GLASS
          </Text>
        </Suspense>
      </Canvas>
    </div>
  );
}
