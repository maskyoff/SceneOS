# R3F Pre-Rendering, Shader Warmup & Loading Pipeline

When opening a 3D site, users often encounter two major issues:
1. **Asset Pop-In**: Meshes and textures popping onto screen asynchronously.
2. **First-Frame Hitch / Shader Stutter**: WebGL lazily compiles shaders only when an object enters the camera view, causing a noticeable 200ms–1000ms freeze.

This skill provides production patterns to pre-fetch assets, pre-compile all GPU shaders upfront, and present a seamless loading transition.

---

## 1. Canonical Production Preload & Loading Boilerplate

```tsx
import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, useTexture, Preload, useProgress, Environment } from '@react-three/drei';

// 1. Preload assets immediately at JS evaluation time (before component mounts)
useGLTF.preload('/models/hero_character.glb');
useTexture.preload('/textures/diffuse_4k.webp');

// 2. Custom Animated Loading Screen Overlay
function LoadingScreen({ onFinished }: { onFinished: () => void }) {
  const { active, progress, loaded, total } = useProgress();
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (progress === 100 && !active) {
      setFading(true);
      const timer = setTimeout(() => onFinished(), 600); // Wait for CSS fade transition
      return () => clearTimeout(timer);
    }
  }, [progress, active, onFinished]);

  if (!active && !fading) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#0a0a10',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 0.6s ease-out',
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? 'none' : 'auto',
      }}
    >
      <div style={{ color: '#00f0ff', fontSize: '18px', fontWeight: 'bold', marginBottom: '12px' }}>
        LOADING 3D UNIVERSE
      </div>
      <div style={{ width: '240px', height: '4px', background: '#222', borderRadius: '2px', overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #00f0ff, #7000ff)',
            transition: 'width 0.2s ease-out',
          }}
        />
      </div>
      <div style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>
        {progress.toFixed(0)}% ({loaded}/{total})
      </div>
    </div>
  );
}

// 3. Main Scene
function HeroContent() {
  const { scene } = useGLTF('/models/hero_character.glb');
  return <primitive object={scene} />;
}

export default function ProductionApp() {
  const [isReady, setIsReady] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#0a0a10', position: 'relative' }}>
      <LoadingScreen onFinished={() => setIsReady(true)} />

      <Canvas camera={{ position: [0, 2, 6], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />

        <Suspense fallback={null}>
          <HeroContent />
          <Environment preset="city" />

          {/*
            <Preload all />: Forces Three.js renderer to compile ALL shaders,
            textures, and node materials to the GPU *before* first frame renders!
          */}
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
```

---

## 2. The GPU Shader Warmup Architecture

### Why First Frames Stutter
By default, WebGL operates **lazily**. A material's vertex and fragment shaders are NOT compiled into GPU binaries when loaded. They are only compiled on the exact frame the object first enters the camera's frustum. If 10 complex PBR materials enter the view at once, the browser freezes for several frames.

### How to Fix:
* **In R3F**: Always put `<Preload all />` inside `<Suspense>` at the root of your `<Canvas>`.
* **In Vanilla Three.js**:
  ```javascript
  // Compile all shaders into GPU programs before removing your loading screen:
  renderer.compile(scene, camera);
  ```

---

## 3. Asset Pre-fetching Strategy

Place preloads at module-level (outside any React component) so downloading begins during initial script parsing:

```typescript
import { useGLTF, useTexture } from '@react-three/drei';

// Pre-fetches 3D geometry & textures immediately
useGLTF.preload('/models/character.glb', '/draco/');
useTexture.preload('/textures/environment.hdr');
```

---

## 4. Drei Built-in `<Loader />` Component

For a zero-configuration, production-styled loading bar:

```tsx
import { Loader } from '@react-three/drei';

export default function App() {
  return (
    <>
      <Canvas>
        <Suspense fallback={null}>
          <Scene />
          <Preload all />
        </Suspense>
      </Canvas>

      <Loader
        containerStyles={{ background: '#0a0a10' }}
        innerStyles={{ width: '300px', height: '6px', background: '#222' }}
        barStyles={{ background: '#00ff88', height: '6px' }}
        dataStyles={{ color: '#fff', fontSize: '13px' }}
        dataInterpolation={(p) => `Loading Engine: ${p.toFixed(0)}%`}
      />
    </>
  );
}
```

---

## 5. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **First interaction stutters / freezes** | Shaders compiled lazily on first movement | Add `<Preload all />` or call `renderer.compile(scene, camera)` |
| **Loading screen stuck at 99%** | Texture loader has unhandled error or missing file | Check browser network tab for 404s and inspect `errors` from `useProgress()` |
| **HDR Environment causes lag spike** | HDR PMREM calculation takes 100ms+ | Preload HDR with `useTexture.preload()` and compile with `<Preload all />` |
| **Next.js Hydration Error** | Canvas rendering on server | Use `dynamic(() => import('./Scene'), { ssr: false })` |

---

## 6. Ready-Made Blueprints & References
* Working Blueprint: [examples/production-loading-prerender.tsx](./examples/production-loading-prerender.tsx)
* Asset Loaders Guide: [03_drei_helpers/03_loaders_and_asset_hooks.md](../../03_drei_helpers/03_loaders_and_asset_hooks.md)
* Loaders & Draco: [01_threejs/06_loaders_and_assets.md](../../01_threejs/06_loaders_and_assets.md)
* Performance Tuning: [02_react_three_fiber/05_performance_and_render_modes.md](../../02_react_three_fiber/05_performance_and_render_modes.md)
