# Leva: GUI Parameter Tuning & Debug Controls

`leva` is the standard GUI control panel for React and React Three Fiber. It replaces legacy `dat.gui` and `lil-gui` with a declarative hook-based API.

## 1. Quick Setup & Canonical Boilerplate

```tsx
import { Canvas } from '@react-three/fiber';
import { useControls, Leva } from 'leva';

function TunableMesh() {
  const { color, roughness, metalness, scale, wireframe } = useControls('Material Tuning', {
    color: '#00ff88',
    roughness: { value: 0.2, min: 0, max: 1, step: 0.05 },
    metalness: { value: 0.8, min: 0, max: 1, step: 0.05 },
    scale: { value: 1.5, min: 0.2, max: 5, step: 0.1 },
    wireframe: false
  });

  return (
    <mesh scale={scale}>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} wireframe={wireframe} />
    </mesh>
  );
}

export default function App() {
  return (
    <>
      <Leva hidden={process.env.NODE_ENV !== 'development'} collapsed={false} />
      <Canvas>
        <ambientLight />
        <TunableMesh />
      </Canvas>
    </>
  );
}
```

## 2. High-Performance Transient Updates (`onChange`)

Prevent React component re-renders during high-frequency slider dragging:

```tsx
import { useRef } from 'react';
import { useControls } from 'leva';
import * as THREE from 'three';

export function ZeroRenderMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useControls({
    posX: {
      value: 0,
      min: -10,
      max: 10,
      onChange: (val) => {
        if (meshRef.current) meshRef.current.position.x = val; // Direct mutation
      },
      transient: true
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry />
      <meshStandardMaterial />
    </mesh>
  );
}
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Leva Panel Obscured / Hidden** | Canvas positioned with higher z-index | Place `<Leva />` outside `<Canvas>` and check z-index |
| **Slider Dragging Lags Heavily** | Every drag step re-renders parent tree | Use `onChange` with `transient: true` |
| **Leva Showing Up in Production** | Hardcoded visible flag | Add `<Leva hidden={process.env.NODE_ENV !== 'development'} />` |
| **Duplicate Control Names Clashing** | Multiple hooks with identical keys | Scope controls with folder names: `useControls('FolderA', { ... })` |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/material-studio-panel.tsx](./examples/material-studio-panel.tsx)
* Getting Started: [07_ui_and_controls_leva/01_leva_getting_started.md](../../07_ui_and_controls_leva/01_leva_getting_started.md)
* Input Types: [07_ui_and_controls_leva/02_input_types_and_schema.md](../../07_ui_and_controls_leva/02_input_types_and_schema.md)
* Folders & Themes: [07_ui_and_controls_leva/03_folders_panels_and_themes.md](../../07_ui_and_controls_leva/03_folders_panels_and_themes.md)
* Production Patterns: [07_ui_and_controls_leva/04_r3f_production_patterns.md](../../07_ui_and_controls_leva/04_r3f_production_patterns.md)
