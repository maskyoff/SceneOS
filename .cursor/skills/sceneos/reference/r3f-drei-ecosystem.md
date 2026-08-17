# Drei Helpers & Abstractions Suite

`@react-three/drei` is the official helper library for `@react-three/fiber`, packaging tested abstractions for cameras, staging, assets, shaders, and UI.

## 1. Quick Reference: The Essential Production Scene

```tsx
import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Float,
  Center,
  Text,
  useGLTF,
  Html
} from '@react-three/drei';

function HeroModel() {
  const { scene } = useGLTF('/models/robot.glb');
  return <primitive object={scene} />;
}
useGLTF.preload('/models/robot.glb');

export default function DreiShowcase() {
  return (
    <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <Environment preset="city" background={false} />
      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2 - 0.05} />

      <Suspense fallback={<Html center>Loading 3D...</Html>}>
        <Center top>
          <Float speed={2} rotationIntensity={1} floatIntensity={1.5}>
            <HeroModel />
          </Float>
        </Center>
        <ContactShadows position={[0, -0.01, 0]} opacity={0.6} scale={10} blur={2} far={4} frames={1} />
        <Text position={[0, 2.5, 0]} fontSize={0.5} color="#ffffff">CYBER MATRIX</Text>
      </Suspense>
    </Canvas>
  );
}
```

## 2. Category Breakdown

* **Cameras**: `OrbitControls`, `CameraControls` (`ref.current.setLookAt()`), `PresentationControls`, `ScrollControls`.
* **Staging**: `Environment` (presets: `'city'`, `'sunset'`, `'studio'`), `Stage`, `ContactShadows` (`frames={1}` for static models), `Sky`, `Sparkles`.
* **Loaders**: `useGLTF`, `useTexture`, `useAnimations` (`actions[name].play()`), `gltfjsx` CLI (`npx gltfjsx model.glb --types`).
* **Text & HTML**: `<Text>` (SDF typography), `<Text3D>` (3D extruded geometry), `<Html>` (projected React DOM in 3D), `<Billboard>`.
* **Special Materials**: `MeshTransmissionMaterial` (frosted glass/refraction), `MeshReflectorMaterial` (glossy floor reflections).
* **Performance**: `<Instances>` & `<Instance>` (1 draw call instancing), `<Detailed>` (LOD), `<AdaptiveDpr />`.

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`useGLTF` Throws Draco Error** | Draco decoder path not found | Provide public path: `useGLTF(url, '/draco/')` |
| **`Html` Occluded or Hidden** | Missing `occlude` or wrong z-index | Add `occlude transform distanceFactor={10}` |
| **`OrbitControls` Stutters** | `enableDamping` without auto-render | Ensure continuous loop or call `invalidate()` |
| **`ContactShadows` GPU Lag** | Re-rendering every frame | Add `frames={1}` for static models |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/luxury-product-configurator.tsx](./examples/luxury-product-configurator.tsx)
* Cameras & Controls: [03_drei_helpers/01_cameras_and_controls.md](../../03_drei_helpers/01_cameras_and_controls.md)
* Staging & Environments: [03_drei_helpers/02_staging_and_environments.md](../../03_drei_helpers/02_staging_and_environments.md)
* Loaders & Hooks: [03_drei_helpers/03_loaders_and_asset_hooks.md](../../03_drei_helpers/03_loaders_and_asset_hooks.md)
* 3D Text & HTML: [03_drei_helpers/04_text_html_and_ui.md](../../03_drei_helpers/04_text_html_and_ui.md)
* Special Materials: [03_drei_helpers/05_special_materials_and_shaders.md](../../03_drei_helpers/05_special_materials_and_shaders.md)
* Instancing: [03_drei_helpers/06_performance_and_instances.md](../../03_drei_helpers/06_performance_and_instances.md)
