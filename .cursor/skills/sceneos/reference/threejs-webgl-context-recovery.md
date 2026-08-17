# WebGL Context Loss Handling & GPU Crash Recovery

Mobile browsers and low-spec laptops will terminate the WebGL context (`webglcontextlost`) if GPU VRAM is exceeded, the device locks/sleeps, or when too many browser tabs open simultaneously.

## 1. WebGL Context Loss Lifecycle & Recovery Pattern

Without an explicit `webglcontextlost` listener, the browser permanently destroys the canvas. Calling `event.preventDefault()` instructs the browser to attempt context restoration:

```typescript
import * as THREE from 'three';

export function setupContextLossGuard(gl: THREE.WebGLRenderer, onRestored?: () => void) {
  const canvas = gl.domElement;

  const handleContextLost = (event: Event) => {
    event.preventDefault(); // CRUCIAL: Tells browser to restore context when GPU resources recover
    console.warn('WebGL context lost! Halting render loop...');
    // Cancel requestAnimationFrame or set pause flag here
  };

  const handleContextRestored = () => {
    console.log('WebGL context successfully restored! Re-initializing shaders & textures...');
    // Re-initialize materials, re-load GLTFs/textures
    if (onRestored) onRestored();
  };

  canvas.addEventListener('webglcontextlost', handleContextLost, false);
  canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

  return () => {
    canvas.removeEventListener('webglcontextlost', handleContextLost);
    canvas.removeEventListener('webglcontextrestored', handleContextRestored);
  };
}
```

## 2. React Three Fiber Integration (`onCreated` & Error Boundary)

```tsx
import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';

export function SafeCanvas({ children }: { children: React.ReactNode }) {
  const [contextLost, setContextLost] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {contextLost && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white' }}>
          GPU recovered. Restoring 3D view...
        </div>
      )}

      <Canvas
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          gl.domElement.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        {!contextLost && children}
      </Canvas>
    </div>
  );
}
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Canvas Permanently Freezes Black** | Missing `event.preventDefault()` | Add listener calling `event.preventDefault()` on `webglcontextlost` |
| **Context Lost Immediately on Mobile** | 4K uncompressed textures exceeded VRAM | Compress textures with KTX2/WebP and downscale to 1024x1024 |
| **Context Lost on Tab Switch** | Background tab throttling | Pause rendering with Page Visibility API |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/context-loss-guard.tsx](./examples/context-loss-guard.tsx)
* Mobile Optimization: [skills/r3f-mobile-optimization/SKILL.md](../r3f-mobile-optimization/SKILL.md)
* Disposal & Architecture: [01_threejs/11_performance_and_debugging.md](../../01_threejs/11_performance_and_debugging.md)
