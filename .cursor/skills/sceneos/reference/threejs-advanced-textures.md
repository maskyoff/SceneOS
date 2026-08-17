# Advanced Textures: Video, Canvas, Triplanar & MatCaps

## 1. `VideoTexture` (Playing Videos on 3D Surfaces)

```tsx
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export function VideoScreen({ src }: { src: string }) {
  const videoTexture = useMemo(() => {
    const video = document.createElement('video');
    video.src = src;
    video.crossOrigin = 'Anonymous';
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.play();

    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }, [src]);

  return (
    <mesh>
      <planeGeometry args={[16 / 9 * 2, 2]} />
      <meshBasicMaterial map={videoTexture} />
    </mesh>
  );
}
```

## 2. `CanvasTexture` (Dynamic Real-Time 2D UI on 3D Meshes)

Paint text, charts, or live drawings on an HTML5 canvas and map it directly onto 3D surfaces:

```tsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function DynamicCounterSurface() {
  const canvas = useMemo(() => document.createElement('canvas'), []);
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const texture = useMemo(() => new THREE.CanvasTexture(canvas), [canvas]);

  useFrame((state) => {
    // Repaint 2D canvas in frame loop:
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 60px monospace';
    ctx.fillText(`TIME: ${state.clock.elapsedTime.toFixed(1)}s`, 60, 260);

    // Mark texture as updated on GPU:
    texture.needsUpdate = true;
  });

  return (
    <mesh>
      <boxGeometry args={[2, 2, 2]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  );
}
```

## 3. `MeshMatcapMaterial` (Ultra-Fast Stylized Lighting)

MatCaps (Material Capture) encode complex studio lighting, chrome, clay, or cartoon shading into a simple circular 2D PNG without requiring any real lights in the scene!

```tsx
import { useMatcapTexture } from '@react-three/drei';

export function StylizedSculpture() {
  // Free 600+ MatCaps provided by Drei:
  const [matcap] = useMatcapTexture('C8D1DC_575B62_818892_6E747B', 512);

  return (
    <mesh>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <meshMatcapMaterial matcap={matcap} />
    </mesh>
  );
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Video Texture Remains Black** | Video paused / audio not muted | Add `video.muted = true; video.play();` |
| **CanvasTexture Blurry** | Low canvas resolution | Set explicit high resolution: `canvas.width = 1024; canvas.height = 1024` |
| **Textures Stretched on Organic Rocks** | Bad UV unwrapping | Use Triplanar shader projection mapping |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/triplanar-and-video-textures.tsx](./examples/triplanar-and-video-textures.tsx)
* Textures & Environments: [01_threejs/05_textures_and_environments.md](../../01_threejs/05_textures_and_environments.md)
* Special Materials: [03_drei_helpers/05_special_materials_and_shaders.md](../../03_drei_helpers/05_special_materials_and_shaders.md)
