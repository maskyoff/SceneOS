# R3F Hooks & Lifecycle Mastery

## 1. `useThree` & `useFrame` Animation Loop

```tsx
import { useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function OrbitingNode() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { viewport, invalidate } = useThree();

  useFrame((state, delta) => {
    meshRef.current.rotation.y += delta * 2.0;
    const t = state.clock.getElapsedTime();
    meshRef.current.position.y = Math.sin(t * 3.0) * 0.5;
    meshRef.current.position.x = state.pointer.x * (viewport.width / 4);
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshStandardMaterial color="cyan" />
    </mesh>
  );
}
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`useThree` / `useFrame` Error** | Called outside of `<Canvas>` tree | Move component inside `<Canvas>` or pass refs |
| **Canvas Not Updating with `demand`** | No state update to trigger render | Call `invalidate()` from `useThree()` or import |
| **Render Priority Collision** | Custom pass blocking default render | Pass explicit priority: `useFrame((state) => { ... }, 1)` |

## 3. Connected Deep-Dive References
* Complete Hooks Guide: [02_react_three_fiber/02_hooks_and_context.md](../../02_react_three_fiber/02_hooks_and_context.md)
* Fundamentals & Canvas: [02_react_three_fiber/01_introduction_and_canvas.md](../../02_react_three_fiber/01_introduction_and_canvas.md)
