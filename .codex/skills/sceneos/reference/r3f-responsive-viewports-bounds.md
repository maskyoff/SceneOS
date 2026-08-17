# R3F Responsive Viewports, Bounds & Mobile Screen Framing

3D scenes frequently break on mobile devices due to **vertical aspect ratios (`aspect < 1`)**, where cameras with fixed vertical FOV crop the left and right sides of models. This skill provides production patterns to auto-frame, scale, and fit 3D scenes on any screen size.

---

## 1. Automatic Framing with Drei `<Bounds>` (The Universal Fix)

The `<Bounds>` component automatically calculates the 3D bounding box of all enclosed meshes and smoothly animates the camera distance/angle so the entire composition fits perfectly inside the screen on any device:

```tsx
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, Center, useGLTF, OrbitControls } from '@react-three/drei';

function HeroModel() {
  const { scene } = useGLTF('/models/car.glb');
  return <primitive object={scene} />;
}

export default function ResponsiveShowcase() {
  return (
    <div style={{ width: '100%', height: '100dvh', position: 'relative' }}>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 45 }}
        dpr={[1, 2]} // Clamp DPR to prevent mobile lag
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />

        <Suspense fallback={null}>
          {/*
            fit: Automatically moves camera to frame scene
            clip: Dynamically updates camera.near / camera.far
            observe: Recalculates bounding box on window resize or geometry change
            margin: Multiplier (1.2 = 20% safe padding around edges)
          */}
          <Bounds fit clip observe margin={1.2}>
            <Center top>
              <HeroModel />
            </Center>
          </Bounds>
        </Suspense>

        <OrbitControls makeDefault enableDamping minPolarAngle={0} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}
```

---

## 2. Dynamic Viewport Math (`useThree().viewport`)

`viewport` returns the visible 3D world units at a given distance from the camera:

```tsx
import { useThree, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

function ResponsiveHeroPlane() {
  // viewport: { width, height, aspect, distance, factor }
  const { viewport } = useThree();
  const meshRef = useRef<THREE.Mesh>(null!);

  // Check if screen is mobile portrait vs desktop landscape
  const isPortrait = viewport.aspect < 1;

  return (
    <group>
      {/* Background plane that ALWAYS covers the exact visible screen dimensions */}
      <mesh position={[0, 0, -2]}>
        <planeGeometry args={[viewport.width, viewport.height]} />
        <meshBasicMaterial color="#111" />
      </mesh>

      {/* Position HUD or badges relative to screen edges */}
      <mesh
        ref={meshRef}
        position={[
          viewport.width / 2 - 1.0,  // 1 unit from right edge
          viewport.height / 2 - 1.0, // 1 unit from top edge
          0
        ]}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color={isPortrait ? 'orange' : 'cyan'} />
      </mesh>
    </group>
  );
}
```

---

## 3. Fixed Horizontal Width (Adapting Vertical FOV)

Standard Three.js `PerspectiveCamera.fov` is **Vertical FOV**. When a desktop screen (16:9) shrinks to mobile portrait (9:16), horizontal width shrinks drastically while height stays tall. To maintain a constant horizontal view width:

```tsx
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function AdaptiveFovCamera({ baseFov = 45, baseAspect = 16 / 9 }) {
  const { camera, size } = useThree();

  useFrame(() => {
    const persCamera = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;

    if (aspect < baseAspect) {
      // Screen is narrower than base aspect: expand vertical FOV to preserve horizontal width
      const hFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) * baseAspect);
      const newVFov = 2 * Math.atan(Math.tan(hFov / 2) / aspect);
      persCamera.fov = THREE.MathUtils.radToDeg(newVFov);
    } else {
      persCamera.fov = baseFov;
    }
    persCamera.updateProjectionMatrix();
  });

  return null;
}
```

---

## 4. Programmatic Framing with `CameraControls`

If using `CameraControls` from `@react-three/drei`:

```tsx
import { useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import * as THREE from 'three';

export function FramingController() {
  const controlsRef = useRef<CameraControls>(null!);

  const fitTargetMesh = (mesh: THREE.Mesh) => {
    // Fits target bounding box into viewport with smooth animation & 20% padding
    controlsRef.current?.fitToBox(mesh, true, {
      paddingLeft: 0.2,
      paddingRight: 0.2,
      paddingTop: 0.2,
      paddingBottom: 0.2
    });
  };

  return <CameraControls ref={controlsRef} smoothTime={0.5} makeDefault />;
}
```

---

## 5. Mobile Canvas Sizing & Layout Checklist

| Rule | Implementation | Why |
| :--- | :--- | :--- |
| **Use `100dvh` not `100vh`** | `<div style={{ width: '100%', height: '100dvh' }}>` | Fixes mobile browser address bar expand/collapse jitter |
| **Touch Action None** | `<div style={{ touchAction: 'none' }}>` | Prevents page scroll / gesture conflicts when interacting with 3D canvas |
| **Clamp DPR** | `<Canvas dpr={[1, 2]}>` or mobile `dpr={[1, 1.5]}` | Prevents 3x–4x Retina displays from rendering 4K textures and overheating |
| **Parent Explicit Size** | Set explicit CSS width/height on parent container | Prevents Three.js renderer defaulting to `0px x 0px` |

---

## 6. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Object Cut Off on Mobile** | Hardcoded camera `position.z` or vertical FOV | Wrap scene inside `<Bounds fit clip observe margin={1.2}>` |
| **Canvas Collapses to 0px** | Parent `<div>` has no explicit CSS height | Add `height: 100vh` or `height: 100dvh; width: 100%` |
| **Screen Jumps When Scrolling on iPhone** | iOS Safari address bar resizing `100vh` | Use CSS `height: 100dvh` on parent container |
| **Controls Stutter on Mobile Swipe** | Default browser pull-to-refresh / gesture conflict | Add `touch-action: none;` to canvas parent container |

---

## 7. Ready-Made Blueprints & References
* Working Blueprint: [examples/responsive-showcase-bounds.tsx](./examples/responsive-showcase-bounds.tsx)
* Hooks & Viewport Guide: [02_react_three_fiber/02_hooks_and_context.md](../../02_react_three_fiber/02_hooks_and_context.md)
* Drei Staging & Bounds: [03_drei_helpers/02_staging_and_environments.md](../../03_drei_helpers/02_staging_and_environments.md)
* Mobile Optimization: [skills/r3f-mobile-optimization/SKILL.md](../r3f-mobile-optimization/SKILL.md)
