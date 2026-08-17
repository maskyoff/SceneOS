# R3F Mobile Performance & Battery Conservation

Running unoptimized 3D scenes on mobile devices causes thermal throttling, dropped frames, and rapid battery depletion. Follow these production optimization patterns.

## 1. Zero-Allocation Scratch Vectors (Eliminate GC Stutter)

Never instantiate `new THREE.Vector3()`, `new THREE.Color()`, or object literals `{ x, y, z }` inside `useFrame` or `requestAnimationFrame`. This creates garbage collection pauses every few seconds.

```typescript
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// ✅ Declare reusable static scratch instances outside component:
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();

export function ZeroAllocationMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    // Reuse scratch vector instead of new THREE.Vector3():
    _v1.set(state.pointer.x * 2, state.pointer.y * 2, 0);
    meshRef.current.position.lerp(_v1, 0.1); // 0 bytes allocated on heap!
  });

  return <mesh ref={meshRef}><boxGeometry /></mesh>;
}
```

## 2. Automatic Tab Pause with Page Visibility API

Pause WebGL rendering and physics completely when the user switches browser tabs:

```tsx
import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';

export function BatteryFriendlyApp() {
  const [active, setActive] = useState(true);

  useEffect(() => {
    const handleVisibility = () => setActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  return (
    <Canvas frameloop={active ? 'always' : 'never'}>
      {/* Scene content */}
    </Canvas>
  );
}
```

## 3. Idle Timeout: Auto-Switch to `frameloop="demand"`

Switch from 60 FPS continuous loop to on-demand rendering after 3 seconds of no user interaction:

```tsx
import { useState, useEffect } from 'react';

export function useIdleFrameloop(idleMs = 3000) {
  const [frameloop, setFrameloop] = useState<'always' | 'demand'>('always');

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const resetTimer = () => {
      setFrameloop('always');
      clearTimeout(timeout);
      timeout = setTimeout(() => setFrameloop('demand'), idleMs);
    };

    window.addEventListener('pointermove', resetTimer);
    window.addEventListener('scroll', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    resetTimer();

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('pointermove', resetTimer);
      window.removeEventListener('scroll', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [idleMs]);

  return frameloop;
}
```

## 4. Mobile Hardware Target Budgets

| Metric | Target on Mobile | Target on Desktop |
| :--- | :--- | :--- |
| **Max Draw Calls** | < 60 - 80 | < 250 - 300 |
| **Max Triangles** | < 100,000 | < 1,000,000 |
| **Max Texture Size** | 1024 x 1024 | 2048 x 2048 |
| **Canvas DPR Clamp** | `dpr={[1, 1.5]}` | `dpr={[1, 2]}` |
| **Total GPU VRAM** | < 120 MB | < 500 MB |

## 5. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Phone Overheating within 5 Mins** | Uncapped 60fps continuous render loop | Implement `useIdleFrameloop()` and clamp `dpr={[1, 1.5]}` |
| **Random Micro-Freezes / Stutters** | Garbage collector cleaning Vector3 allocations | Replace with module-level `_v1` scratch variables |
| **WebGL Context Lost on Mobile Safari** | VRAM exceeded with 4K textures | Downscale textures to 1024x1024 with KTX2/WebP |

## 6. Ready-Made Blueprints & References
* Working Blueprint: [examples/battery-friendly-canvas.tsx](./examples/battery-friendly-canvas.tsx)
* VRAM Footprint Calculator: [skills/scripts/vram-calculator.js](../scripts/vram-calculator.js)
* Performance Tuning: [02_react_three_fiber/05_performance_and_render_modes.md](../../02_react_three_fiber/05_performance_and_render_modes.md)
