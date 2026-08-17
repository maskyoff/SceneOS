# WebGL Render Pipeline & Render-to-Texture (RTT)

Direct control over the WebGL rendering pipeline, offscreen framebuffers (`WebGLRenderTarget`), and canvas context configurations.

## 1. WebGLRenderer Power & Precision Flags

```javascript
import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#canvas'),
  antialias: true,
  alpha: true,                      // Transparent canvas over HTML background
  powerPreference: 'high-performance', // Forces discrete GPU (Nvidia/AMD) on laptops
  preserveDrawingBuffer: true,      // CRUCIAL: Allows renderer.domElement.toDataURL() screenshots
  stencil: true,                    // Enables stencil buffer for 3D clipping & portals
  depth: true,
  logarithmicDepthBuffer: false
});
```

## 2. Render-to-Texture (RTT / `WebGLRenderTarget`)

Render a sub-scene or secondary camera into an offscreen texture to create security monitors, rear-view mirrors, or portals:

```tsx
import { useMemo, useRef } from 'react';
import { useFrame, createPortal } from '@react-three/fiber';
import * as THREE from 'three';

export function SecurityCameraMonitor() {
  // 1. Offscreen Render Target buffer
  const renderTarget = useMemo(() => new THREE.WebGLRenderTarget(512, 512), []);
  const virtualCamera = useMemo(() => new THREE.PerspectiveCamera(50, 1, 0.1, 100), []);
  const virtualScene = useMemo(() => new THREE.Scene(), []);

  virtualCamera.position.set(0, 4, 6);
  virtualCamera.lookAt(0, 0, 0);

  useFrame(({ gl }) => {
    // 2. Render virtual scene into offscreen texture:
    gl.setRenderTarget(renderTarget);
    gl.render(virtualScene, virtualCamera);
    gl.setRenderTarget(null); // Reset back to default screen buffer
  });

  return (
    <>
      {/* Offscreen 3D contents rendered into the virtual scene */}
      {createPortal(
        <>
          <ambientLight intensity={0.5} />
          <mesh><boxGeometry /><meshStandardMaterial color="hotpink" /></mesh>
        </>,
        virtualScene
      )}

      {/* 3D Monitor Screen displaying the offscreen texture */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[2, 2]} />
        <meshBasicMaterial map={renderTarget.texture} />
      </mesh>
    </>
  );
}
```

## 3. Exporting High-Res Canvas Screenshots (PNG)

```typescript
export function exportCanvasScreenshot(gl: THREE.WebGLRenderer, filename = 'scene.png') {
  // Requires preserveDrawingBuffer: true on WebGLRenderer
  const dataURL = gl.domElement.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataURL;
  link.click();
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`toDataURL()` Returns Blank / Black Image** | `preserveDrawingBuffer` false | Set `preserveDrawingBuffer: true` in renderer initialization |
| **Offscreen Target Upside Down** | Texture V-coordinate flipped | Set `renderTarget.texture.flipY = true` or adjust UVs |
| **Laptops Lagging on Integrated GPU** | Browser defaulted to low-power GPU | Add `powerPreference: 'high-performance'` |
| **Render Target VRAM Leak** | RenderTarget not disposed | Always call `renderTarget.dispose()` on unmount |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/surveillance-security-camera-rtt.tsx](./examples/surveillance-security-camera-rtt.tsx)
* Core & Pipeline: [01_threejs/01_core_and_architecture.md](../../01_threejs/01_core_and_architecture.md)
* Performance & Disposal: [01_threejs/11_performance_and_debugging.md](../../01_threejs/11_performance_and_debugging.md)
