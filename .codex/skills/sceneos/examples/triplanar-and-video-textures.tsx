import React, { useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Center } from '@react-three/drei';
import * as THREE from 'three';

// Dynamic Canvas Texture Component
function DynamicClockMonitor() {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const texture = new THREE.CanvasTexture(canvas);
    return { canvas, texture };
  }, []);

  useFrame((state) => {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);

      // Draw futuristic cyber UI
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, 472, 472);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 36px monospace';
      ctx.fillText('SYSTEM MONITOR v2.0', 50, 100);

      ctx.fillStyle = '#22c55e';
      ctx.font = '28px monospace';
      ctx.fillText(`FPS: 60.0`, 50, 180);
      ctx.fillText(`TIME: ${state.clock.elapsedTime.toFixed(2)}s`, 50, 240);

      // Animated progress bar
      const progress = (state.clock.elapsedTime % 5) / 5;
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(50, 320, progress * 412, 40);

      texture.needsUpdate = true;
    }
  });

  return (
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[3, 3, 0.2]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}

export default function TexturesShowcase() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 5], fov: 50 }}>
        <Center>
          <DynamicClockMonitor />
        </Center>
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
