# Multi-View Portals & Single Canvas Grids

Browsers strictly limit WebGL contexts to **8 to 16 maximum**. Creating multiple `<Canvas>` elements on an e-commerce page or dashboard will crash the GPU. Drei's `<View>` solves this by rendering unlimited 3D views inside **1 single canvas** via WebGL scissor rects.

## 1. Canonical Setup (1 Canvas + Many Views)

```tsx
import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { View, OrbitControls, PerspectiveCamera } from '@react-three/drei';

export function ProductGrid() {
  const containerRef = useRef<HTMLDivElement>(null!);

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', minHeight: '100vh' }}>
      {/* HTML Content & Multiple 3D Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, padding: 40 }}>
        <ProductCard color="hotpink" geometry="box" />
        <ProductCard color="royalblue" geometry="sphere" />
        <ProductCard color="lime" geometry="torus" />
      </div>

      {/* Single Fixed Canvas Rendering All Views */}
      <Canvas
        eventSource={containerRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none' // Allows clicking through HTML
        }}
      >
        <View.Port />
      </Canvas>
    </div>
  );
}

function ProductCard({ color, geometry }: { color: string; geometry: string }) {
  return (
    <div style={{ background: '#1e293b', borderRadius: 12, padding: 16 }}>
      {/* View tracks this exact DOM element position */}
      <View style={{ width: '100%', height: 220 }}>
        <PerspectiveCamera makeDefault position={[0, 0, 4]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} />
        <mesh>
          {geometry === 'box' && <boxGeometry args={[1.5, 1.5, 1.5]} />}
          {geometry === 'sphere' && <sphereGeometry args={[1, 32, 32]} />}
          {geometry === 'torus' && <torusGeometry args={[1, 0.3, 32, 64]} />}
          <meshStandardMaterial color={color} />
        </mesh>
        <OrbitControls makeDefault />
      </View>
      <h3 style={{ color: 'white', marginTop: 12 }}>3D Product Item</h3>
    </div>
  );
}
```

## 2. Props & Optimization
* **`eventSource={containerRef}`**: Routes DOM pointer events from the parent container directly into each isolated `<View>`.
* **`frames={1}` on `<View>`**: For static 3D thumbnails, set `frames={1}` to render only on hover/interaction (saving 95% GPU power).

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Error: Too many active WebGL contexts`** | Rendered multiple `<Canvas>` components | Use a single `<Canvas>` with `<View.Port />` and multiple `<View>` cards |
| **Raycast / Clicks Broken on Views** | Missing `eventSource` on `<Canvas>` | Pass parent container ref to `<Canvas eventSource={containerRef}>` |
| **3D Views Displaced on Scroll** | Scissor tracking delayed | `<View>` tracks scroll automatically when `eventSource` is set |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/ecommerce-3d-product-grid.tsx](./examples/ecommerce-3d-product-grid.tsx)
* Drei Portals & Views: [03_drei_helpers/04_text_html_and_ui.md](../../03_drei_helpers/04_text_html_and_ui.md)
* Performance Tuning: [02_react_three_fiber/05_performance_and_render_modes.md](../../02_react_three_fiber/05_performance_and_render_modes.md)
