# Maath & Math Utilities for 3D

`maath` is an ultra-fast, zero-dependency math and animation utility library tailored for Three.js and React Three Fiber.

## 1. Frame-Rate Independent Smoothing (`maath/easing`)

Traditional `lerp(a, b, 0.1)` varies heavily between 60 Hz and 144 Hz displays. `maath/easing`'s `damp` produces mathematically identical smooth springs at any frame rate using `delta`.

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';

export function SmoothFollower() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    // 1. damp3: Position smoothing toward pointer
    easing.damp3(
      meshRef.current.position,
      [state.pointer.x * 3, state.pointer.y * 3, 0],
      0.25, // Lambda smooth time
      delta // Per-frame delta in seconds
    );

    // 2. dampE: Shortest-path Euler rotation (No 360-degree flip glitch!)
    easing.dampE(
      meshRef.current.rotation,
      [state.pointer.y * 0.5, state.pointer.x * 0.5, 0],
      0.25,
      delta
    );

    // 3. dampC: Smooth color transition
    const targetColor = state.pointer.x > 0 ? '#00ff88' : '#ff0055';
    easing.dampC(
      (meshRef.current.material as THREE.MeshStandardMaterial).color,
      targetColor,
      0.25,
      delta
    );
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#00ff88" />
    </mesh>
  );
}
```

## 2. Complete `maath/easing` Functions Reference

| Function | Target Type | Example Usage |
| :--- | :--- | :--- |
| `damp(obj, key, val, lambda, delta)` | Scalar property | `easing.damp(mesh.scale, 'x', 2, 0.25, delta)` |
| `damp2(vec2, target, lambda, delta)` | `THREE.Vector2` | `easing.damp2(uvOffset, [0.5, 0.5], 0.25, delta)` |
| `damp3(vec3, target, lambda, delta)` | `THREE.Vector3` | `easing.damp3(mesh.position, [x, y, z], 0.25, delta)` |
| `dampE(euler, target, lambda, delta)` | `THREE.Euler` | Shortest-path angle rotation |
| `dampQ(quat, target, lambda, delta)` | `THREE.Quaternion` | Slerp quaternion interpolation |
| `dampC(color, target, lambda, delta)` | `THREE.Color` | `#hex`, `THREE.Color`, or `[r, g, b]` |

## 3. Fast Point Cloud Buffer Generators (`maath/random`)

* `random.inSphere(buffer, { radius: 15 })` (Volumetric sphere)
* `random.onSphere(buffer, { radius: 10 })` (Sphere surface shell)
* `random.inBox(buffer, { sides: [5, 5, 5] })` (Volumetric box)

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Object Jumps / Teleports on First Frame** | `delta` is huge after background tab | Clamp delta: `Math.min(delta, 0.1)` |
| **Gimbal Lock Flips with Euler** | Using `damp3` on rotation | Use `dampE` for shortest-path Euler interpolation |
| **Point Cloud Points Stacking** | Buffer size mismatch | Ensure `Float32Array(count * 3)` for 3D coordinates |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/audio-reactive-particles.tsx](./examples/audio-reactive-particles.tsx)
* Damping & Easing: [08_math_and_animation_maath/01_maath_damping_and_easing.md](../../08_math_and_animation_maath/01_maath_damping_and_easing.md)
* Random Generators: [08_math_and_animation_maath/02_maath_random_and_generators.md](../../08_math_and_animation_maath/02_maath_random_and_generators.md)
* Geometry Math: [08_math_and_animation_maath/03_maath_geometry_and_vectors.md](../../08_math_and_animation_maath/03_maath_geometry_and_vectors.md)
