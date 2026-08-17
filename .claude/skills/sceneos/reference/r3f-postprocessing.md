# Post-Processing & Screen Effects Suite

`@react-three/postprocessing` wraps the high-performance `postprocessing` engine, automatically merging multiple screen effects into **1 single combined fragment shader pass**.

## 1. Quick Setup & Canonical Boilerplate

```tsx
import { Canvas } from '@react-three/fiber';
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  ToneMapping,
  SMAA
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

export default function PostScene() {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <mesh position={[0, 0, 0]}>
        <torusKnotGeometry args={[1, 0.3, 128, 32]} />
        <meshStandardMaterial color="black" emissive="#00ffcc" emissiveIntensity={2.5} />
      </mesh>

      <EffectComposer multisampling={4} disableNormalPass>
        <Bloom luminanceThreshold={1.0} luminanceSmoothing={0.9} intensity={1.5} mipmapBlur />
        <Noise opacity={0.03} />
        <Vignette darkness={1.1} offset={0.1} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <SMAA />
      </EffectComposer>
    </Canvas>
  );
}
```

## 2. Selective Outlines & Selective Glow

```tsx
import { useState } from 'react';
import { Selection, Select, EffectComposer, Outline } from '@react-three/postprocessing';

function SelectionDemo() {
  const [hovered, setHovered] = useState(false);

  return (
    <Selection>
      <EffectComposer autoClear={false}>
        <Outline edgeStrength={100} visibleEdgeColor={0x00ff88} hiddenEdgeColor={0x004422} />
      </EffectComposer>
      <Select enabled={hovered}>
        <mesh onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
          <boxGeometry />
          <meshStandardMaterial color="royalblue" />
        </mesh>
      </Select>
    </Selection>
  );
}
```

## 3. Performance Checklist
* Set `resolutionScale={0.75}` on `<EffectComposer>` on low-end hardware.
* Always enable `mipmapBlur` on `<Bloom />`.
* Use `disableNormalPass` unless using SSAO or SSR.

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Entire Screen Blows Out White** | `luminanceThreshold` too low | Set `luminanceThreshold={1.0}` and increase `emissiveIntensity={2}` on glowing meshes |
| **SSAO / DOF Broken / Pitch Black** | Missing depth buffer | Ensure `<EffectComposer depthBuffer>` is enabled |
| **Jagged Pixel Edges** | Standard WebGL AA disabled by passes | Add `<SMAA />` or `<FXAA />` at end of `<EffectComposer>` |
| **FPS Drop on Mobile** | Rendering at full 4K retina resolution | Add `resolutionScale={0.5}` to `<EffectComposer>` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/cyberpunk-bloom-scene.tsx](./examples/cyberpunk-bloom-scene.tsx)
* Overview & Architecture: [05_postprocessing/01_react_postprocessing_guide.md](../../05_postprocessing/01_react_postprocessing_guide.md)
* Effects Catalog: [05_postprocessing/02_effects_catalog_and_configurations.md](../../05_postprocessing/02_effects_catalog_and_configurations.md)
* Selective Outlines: [05_postprocessing/03_selective_effects_and_outlines.md](../../05_postprocessing/03_selective_effects_and_outlines.md)
* Custom Shaders: [05_postprocessing/04_performance_and_custom_passes.md](../../05_postprocessing/04_performance_and_custom_passes.md)
