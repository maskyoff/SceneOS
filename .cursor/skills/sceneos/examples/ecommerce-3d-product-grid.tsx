import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { View, OrbitControls, PerspectiveCamera, Environment, Center } from '@react-three/drei';

interface ProductItem {
  id: number;
  title: string;
  price: string;
  color: string;
  type: 'cube' | 'torus' | 'sphere';
}

const PRODUCTS: ProductItem[] = [
  { id: 1, title: 'Quantum Cube', price: '$249', color: '#ec4899', type: 'cube' },
  { id: 2, title: 'Hyper Torus', price: '$399', color: '#38bdf8', type: 'torus' },
  { id: 3, title: 'Orb of Light', price: '$189', color: '#22c55e', type: 'sphere' },
  { id: 4, title: 'Cyber Prism', price: '$520', color: '#f59e0b', type: 'cube' }
];

function Card3DThumbnail({ item }: { item: ProductItem }) {
  return (
    <div style={{
      background: '#0f172a',
      borderRadius: 16,
      border: '1px solid #1e293b',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* 3D View embedded in DOM */}
      <View style={{ width: '100%', height: 240 }}>
        <PerspectiveCamera makeDefault position={[0, 0, 4]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} />
        <Environment preset="city" />

        <Center>
          <mesh>
            {item.type === 'cube' && <boxGeometry args={[1.5, 1.5, 1.5]} />}
            {item.type === 'torus' && <torusGeometry args={[1, 0.3, 32, 64]} />}
            {item.type === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
            <meshStandardMaterial color={item.color} roughness={0.2} metalness={0.8} />
          </mesh>
        </Center>

        <OrbitControls makeDefault enableZoom={false} />
      </View>

      {/* HTML Description */}
      <div style={{ padding: 16 }}>
        <h3 style={{ color: 'white', margin: '0 0 8px 0' }}>{item.title}</h3>
        <p style={{ color: '#94a3b8', margin: 0, fontWeight: 'bold' }}>{item.price}</p>
      </div>
    </div>
  );
}

export default function EcommerceProductGrid() {
  const containerRef = useRef<HTMLDivElement>(null!);

  return (
    <div ref={containerRef} style={{ minHeight: '100vh', background: '#020617', padding: '40px 20px', position: 'relative' }}>
      <h1 style={{ color: 'white', textAlign: 'center', marginBottom: 40, fontFamily: 'sans-serif' }}>
        FUTURE COMMERCE CATALOG (1 Canvas)
      </h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 24,
        maxWidth: 1200,
        margin: '0 auto'
      }}>
        {PRODUCTS.map((p) => (
          <Card3DThumbnail key={p.id} item={p} />
        ))}
      </div>

      {/* Single shared background canvas */}
      <Canvas dpr={[1, 2]}eventSource={containerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none'
        }}
      >
        <View.Port />
      </Canvas>
    </div>
  );
}
