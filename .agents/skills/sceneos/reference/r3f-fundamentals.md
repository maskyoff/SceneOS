# R3F Fundamentals & Declarative 3D

React Three Fiber is a React reconciler for Three.js. Three.js classes map directly to camelCase JSX elements (`new THREE.Mesh()` -> `<mesh />`).

## 1. Quick Setup & Canonical Boilerplate

```tsx
import React, { useRef, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function RotatingMesh() {
  const ref = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    ref.current.rotation.x += delta;
    ref.current.rotation.y += delta * 0.5;
  });

  return (
    <mesh
      ref={ref}
      position={[0, 0, 0]}
      onClick={(e) => { e.stopPropagation(); console.log('Hit point:', e.point); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="hotpink" roughness={0.3} />
    </mesh>
  );
}

export default function Scene() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas
        camera={{ position: [0, 2, 5], fov: 60 }}
        dpr={[1, 2]} // Clamp pixel ratio: mobile safety
        shadows="soft"
        frameloop="always" // Use 'demand' for static/configurator apps
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
        <Suspense fallback={null}>
          <RotatingMesh />
        </Suspense>
      </Canvas>
    </div>
  );
}
```

## 2. The Golden Rules & Performance Budgets

1. **NEVER call `setState` in `useFrame`**: Triggers 60+ React re-renders/sec. Mutate Three.js object properties directly (`ref.current.position.x += delta`).
2. **Always clamp DPR**: Add `dpr={[1, 2]}` to `<Canvas>`. Uncapped 3x-4x Retina screens kill GPU framerates.
3. **Always call `e.stopPropagation()` in 3D events**: Raycasts punch through overlapping meshes unless stopped.
4. **Hardware Targets**: Mobile: <80 draw calls, <100k tris | Desktop: <250 draw calls, <500k tris.

## 3. Core Hooks & Props Reference

| Hook / Prop | Purpose | Example |
| :--- | :--- | :--- |
| `useThree()` | Access renderer, scene, camera, viewport | `const { gl, camera, viewport, invalidate } = useThree()` |
| `useFrame((state, delta))` | Animation loop execution | `ref.current.rotation.y += delta` |
| `frameloop="demand"` | Static CAD/configurator mode | Re-renders only on state update or `invalidate()` |
| `attach="material"` | Non-Object3D attachment | `<meshStandardMaterial attach="material-0" color="red" />` |

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Instant Fix |
| :--- | :--- | :--- |
| **Black Screen** | Mesh inside camera near plane or no lights | Move camera back (`position={[0, 2, 5]}`) and add `<ambientLight />` |
| **Lag on Resize/Scroll** | Canvas container has 0px height | Set explicit `width: 100vw; height: 100vh` on parent div |
| **Next.js Hydration Error** | Canvas rendered during SSR | Use `dynamic(() => import('./Scene'), { ssr: false })` |
| **Raycast Missing Meshes** | Invisible hitbox has no geometry | Always attach `<boxGeometry />` or `<sphereGeometry />` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/responsive-fullscreen-hero.tsx](./examples/responsive-fullscreen-hero.tsx)
* Canvas & Scene Graph: [02_react_three_fiber/01_introduction_and_canvas.md](../../02_react_three_fiber/01_introduction_and_canvas.md)
* Hooks & Lifecycle: [02_react_three_fiber/02_hooks_and_context.md](../../02_react_three_fiber/02_hooks_and_context.md)
* Events & Raycasting: [02_react_three_fiber/03_events_and_pointer_interactions.md](../../02_react_three_fiber/03_events_and_pointer_interactions.md)
* Performance Tuning: [02_react_three_fiber/05_performance_and_render_modes.md](../../02_react_three_fiber/05_performance_and_render_modes.md)
