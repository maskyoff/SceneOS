# Three.js Lighting & HDR Tone Mapping Pipeline

Lighting determines whether a 3D scene looks like a cheap plastic video game or a photorealistic cinematic render.

## 1. The Pro 3-Point Studio Lighting Formula

```
           [Rim / Back Light] (High Intensity 2.0, Cool Accent)
                   \
                    \
                 [Target Mesh]
                 /          \
                /            \
[Key Light] (Warm, 1.5)     [Fill Light] (Soft Diffuse, 0.4)
```

```tsx
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';

export function StudioLighting() {
  return (
    <>
      {/* 1. Key Light (Primary shadow caster, warm 45° offset) */}
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.8}
        color="#fff4e0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={4}
        shadow-bias={-0.0001}
        shadow-normalBias={0.05} // Eliminates self-shadow acne on curves
      />

      {/* 2. Fill Light (Soft cool diffuse to lift shadows) */}
      <directionalLight position={[-6, 4, 3]} intensity={0.4} color="#dbeafe" />

      {/* 3. Rim / Hair Light (Strong back highlight for edge separation) */}
      <spotLight
        position={[0, 8, -6]}
        intensity={3.0}
        color="#38bdf8"
        angle={Math.PI / 4}
        penumbra={0.5}
      />

      {/* 4. Ambient Base (Low intensity to avoid washing out contrast) */}
      <ambientLight intensity={0.2} />
    </>
  );
}
```

## 2. Tone Mapping: `AgXToneMapping` vs. `ACESFilmic`

In modern Three.js (r160+):
* **`AgXToneMapping` (Recommended)**: Preserves vibrant color saturation in over-exposed highlights without clipping to pure yellow/white (like Blender's default AgX).
* **`ACESFilmicToneMapping`**: Cinematic high-contrast curve.
* **`NeutralToneMapping`**: Khronos standard for exact e-commerce product color fidelity.

```javascript
renderer.toneMapping = THREE.AgXToneMapping; // or ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0;
```

## 3. High Dynamic Range (HDR) IBL & `PMREMGenerator`

```javascript
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();

new RGBELoader().load('/hdr/studio_small.hdr', (hdrTexture) => {
  const envMap = pmremGenerator.fromEquirectangular(hdrTexture).texture;
  scene.environment = envMap; // Global IBL reflections
  scene.background = envMap;
  scene.backgroundBlurriness = 0.4;
  hdrTexture.dispose();
  pmremGenerator.dispose();
});
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Colors Blow Out to White/Yellow** | ACES Filmic highlight clipping | Switch to `renderer.toneMapping = THREE.AgXToneMapping` |
| **Scene Too Dark / Muddy** | Ambient light too low and no HDR | Add `<Environment preset="city" />` for global reflections |
| **Shadows Missing Outside Center** | Shadow frustum box too small | Adjust `shadow.camera.left/right/top/bottom` to enclose scene |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/photometric-studio-lighting.tsx](./examples/photometric-studio-lighting.tsx)
* Lighting & Shadows: [01_threejs/04_lighting_and_shadows.md](../../01_threejs/04_lighting_and_shadows.md)
* Textures & HDR: [01_threejs/05_textures_and_environments.md](../../01_threejs/05_textures_and_environments.md)
