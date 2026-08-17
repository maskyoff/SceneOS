# R3F Debug Gizmos, Stats & Transform Controls

This skill covers all live in-browser visual debugging tools, performance monitors, transform gizmos, and camera orientation helpers in the React Three Fiber and Drei ecosystem.

---

## 1. Quick Setup & Canonical Debug Studio

```tsx
import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  GizmoHelper,
  GizmoViewport,
  StatsGl,
  Grid,
  PivotControls,
  useHelper
} from '@react-three/drei';
import * as THREE from 'three';

function TunableLight() {
  const lightRef = useRef<THREE.DirectionalLight>(null!);
  // Visualizes the directional light's target and rays in the viewport
  useHelper(lightRef, THREE.DirectionalLightHelper, 1, 'cyan');

  return <directionalLight ref={lightRef} position={[5, 8, 5]} intensity={1.5} castShadow />;
}

function InteractiveHero() {
  return (
    // PivotControls: Floating live 3D transform manipulator
    <PivotControls
      anchor={[0, 0, 0]}
      depthTest={false}
      scale={1.2}
      lineWidth={3}
      axisColors={['#ff3b30', '#34c759', '#007aff']}
    >
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#00f0ff" roughness={0.2} metalness={0.8} />
      </mesh>
    </PivotControls>
  );
}

export default function DebugScene() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#080810' }}>
      <Canvas camera={{ position: [0, 5, 8], fov: 45 }}>
        <ambientLight intensity={0.4} />
        <TunableLight />

        <InteractiveHero />

        {/* Infinite ground grid with fade */}
        <Grid
          infiniteGrid
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#222"
          sectionSize={2.5}
          sectionThickness={1.2}
          sectionColor="#444"
          fadeDistance={30}
          fadeStrength={1.5}
        />

        {/* Live FPS, Draw Calls, Triangles & GPU Memory graph */}
        <StatsGl className="stats-panel" />

        {/* Bottom-right interactive orientation compass */}
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport axisColors={['#ff3b30', '#34c759', '#007aff']} labelColor="#fff" />
        </GizmoHelper>

        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
```

---

## 2. Interactive Mesh Transform Controls

### `PivotControls` (Modern Floating Manipulator)
```tsx
import { PivotControls } from '@react-three/drei';

<PivotControls
  depthTest={false} // Always visible through geometries
  anchor={[0, 0, 0]} // Pivot center relative to mesh
  scale={1.5}
  onDrag={({ matrix }) => {
    // Access updated local Matrix4 in real-time
  }}
>
  <mesh><sphereGeometry /></mesh>
</PivotControls>
```

### `TransformControls` (Classic Translate / Rotate / Scale Gizmo)
```tsx
import { TransformControls, OrbitControls } from '@react-three/drei';
import { useState } from 'react';

function TransformableObject() {
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');

  return (
    <>
      <TransformControls mode={mode}>
        <mesh position={[0, 1, 0]}>
          <boxGeometry />
          <meshStandardMaterial color="royalblue" />
        </mesh>
      </TransformControls>
      {/* makeDefault ensures TransformControls automatically disables OrbitControls while dragging */}
      <OrbitControls makeDefault />
    </>
  );
}
```

---

## 3. Performance & GPU Profilers

| Tool | Package | What it measures |
| :--- | :--- | :--- |
| **`<Perf />`** | `r3f-perf` | **The standard R3F profiler**: Real-time FPS graph, GPU frame time, CPU frame time, **draw calls**, **geometries**, **textures**, **materials**, **shaders**, and VRAM. |
| **`<StatsGl />`** | `@react-three/drei` | Modern Drei WebGL/WebGPU stats overlay. |
| **`<Stats />`** | `@react-three/drei` | Classic lightweight FPS, MS, and MB memory meters. |

```tsx
import { Perf } from 'r3f-perf';

function Scene() {
  return (
    <Canvas>
      {/* Position in any corner: 'top-left', 'top-right', 'bottom-left', 'bottom-right' */}
      <Perf position="top-left" minimal={false} />
      <MainContent />
    </Canvas>
  );
}
```

---

## 4. Visual Helpers with `useHelper`

Connect Three.js helper classes directly to component refs without manual scene addition/removal:

```tsx
import { useRef } from 'react';
import { useHelper } from '@react-three/drei';
import * as THREE from 'three';

function SceneHelpers() {
  const spotLightRef = useRef<THREE.SpotLight>(null!);
  const pointLightRef = useRef<THREE.PointLight>(null!);

  useHelper(spotLightRef, THREE.SpotLightHelper, 'white');
  useHelper(pointLightRef, THREE.PointLightHelper, 0.5, 'yellow');

  return (
    <>
      <spotLight ref={spotLightRef} position={[5, 10, 5]} angle={0.3} />
      <pointLight ref={pointLightRef} position={[-3, 4, 0]} />
    </>
  );
}
```

---

## 5. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Camera spins when dragging TransformControls** | OrbitControls fighting gizmo drag events | Add `makeDefault` on `<OrbitControls />` |
| **GizmoHelper hidden or blurry** | Postprocessing EffectComposer overriding HUD pass | Place GizmoHelper outside main effect passes or render in separate HUD |
| **PivotControls handles occluded by mesh** | Depth test enabled | Set `depthTest={false}` on `<PivotControls>` |
| **Stats overlay blocked by DOM UI** | CSS z-index conflict | Style `.stats-panel` with `z-index: 9999; position: fixed;` |

---

## 6. Ready-Made Blueprints & References
* Working Blueprint: [examples/debug-studio-gizmos.tsx](./examples/debug-studio-gizmos.tsx)
* Staging & Helpers Guide: [03_drei_helpers/02_staging_and_environments.md](../../_docs/03_drei_helpers/02_staging_and_environments.md)
* Leva Controls: [skills/r3f-ui-controls-leva/SKILL.md](../r3f-ui-controls-leva/SKILL.md)
