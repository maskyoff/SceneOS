# Multi-GLTF Scene Composition & Normalization

When assembling real-world 3D scenes from multiple GLTF/GLB files, models often suffer from **scale mismatches** (e.g. meters vs centimeters), **off-center pivot origins**, **floating/underground offsets**, and **unshared shadow configurations**.

This skill provides the canonical formulas and components to normalize, auto-scale, ground-snap, and compose multiple GLTF models seamlessly.

---

## 1. Quick Setup & Canonical Normalization Pipeline

```tsx
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, Center, Resize, Clone, OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

// Model A: Environment / Room Scene
function EnvironmentStage() {
  const { scene } = useGLTF('/models/room_environment.glb');

  return (
    // Center the entire room at (0, 0, 0)
    <Center top={false} bottom={true}>
      <Clone object={scene} castShadow receiveShadow />
    </Center>
  );
}

// Model B: Hero Model with Auto-Scaling & Ground Snapping
interface HeroModelProps {
  url: string;
  targetHeight?: number;
  position?: [number, number, number];
}

function NormalizedHero({ url, targetHeight = 2.0, position = [0, 0, 0] }: HeroModelProps) {
  const { scene } = useGLTF(url);

  return (
    <group position={position}>
      {/* 1. Resize scales the model so its largest dimension is exactly targetHeight units */}
      <Resize size={targetHeight}>
        {/* 2. Center with bottom={true} snaps the bottom bounding box (feet/base) exactly to y=0 */}
        <Center top={false} bottom={true}>
          <Clone
            object={scene}
            castShadow
            receiveShadow
            inject={<meshStandardMaterial roughness={0.3} metalness={0.7} />} // Optional material override
          />
        </Center>
      </Resize>
    </group>
  );
}

export default function CompositeScene() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#0a0a14' }}>
      <Canvas shadows camera={{ position: [0, 3, 6], fov: 45 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 8, 5]} intensity={1.5} castShadow shadow-mapSize={[1024, 1024]} />

        <Suspense fallback={null}>
          {/* Room Environment */}
          <EnvironmentStage />

          {/* Hero Character normalized to exactly 2.0 meters tall standing on floor */}
          <NormalizedHero url="/models/robot.glb" targetHeight={2.0} position={[0, 0, 0]} />

          {/* Secondary Prop normalized to 0.8 meters tall placed next to hero */}
          <NormalizedHero url="/models/chest.glb" targetHeight={0.8} position={[1.5, 0, 0]} />

          <ContactShadows position={[0, 0.01, 0]} opacity={0.7} scale={10} blur={2} />
          <Environment preset="city" />
        </Suspense>

        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
    </div>
  );
}
```

---

## 2. Programmatic Normalization Math (Vanilla & Imperative)

If you need to calculate bounds, dimensions, and offsets imperatively in pure Three.js or `useEffect`:

```typescript
import * as THREE from 'three';

export function normalizeGLTFModel(
  model: THREE.Object3D,
  targetSize: number = 2.0,
  snapToGround: boolean = true
): { boundingBox: THREE.Box3; dimensions: THREE.Vector3; scaleFactor: number } {
  // 1. Calculate the raw bounding box
  const box = new THREE.Box3().setFromObject(model);
  const dimensions = new THREE.Vector3();
  box.getSize(dimensions);

  // 2. Compute proportional scale factor
  const maxDim = Math.max(dimensions.x, dimensions.y, dimensions.z);
  const scaleFactor = maxDim > 0 ? targetSize / maxDim : 1.0;
  model.scale.setScalar(scaleFactor);

  // 3. Re-calculate bounding box after scaling
  box.setFromObject(model);

  // 4. Center X/Z and snap bottom to Y = 0
  const center = new THREE.Vector3();
  box.getCenter(center);

  model.position.x -= center.x;
  model.position.z -= center.z;

  if (snapToGround) {
    model.position.y -= box.min.y; // Feet sit exactly at y = 0
  }

  // 5. Enable shadow casting and receiving recursively
  model.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  return { boundingBox: box, dimensions, scaleFactor };
}
```

---

## 3. Bone Sockets: Attaching an Accessory GLB to a Character Bone

To attach an accessory model (e.g. a sword, shield, hat, or tool) to a specific animated bone in another GLB:

```tsx
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export function CharacterWithWeapon() {
  const character = useGLTF('/models/character_rigged.glb');
  const sword = useGLTF('/models/sword.glb');

  // Locate the target hand bone in the character's skeleton
  const rightHandBone = character.nodes['mixamorigRightHand'] as THREE.Bone;

  return (
    <group>
      {/* Main Character */}
      <primitive object={character.scene} />

      {/* Attach sword directly under the hand bone coordinate frame */}
      {rightHandBone && (
        <primitive object={rightHandBone}>
          <group position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.8}>
            <primitive object={sword.scene} />
          </group>
        </primitive>
      )}
    </group>
  );
}
```

---

## 4. Multi-Instance Cloning (`Clone` & `SkeletonUtils`)

Never mount the exact same `gltf.scene` multiple times in React — mutations and animations will clash.

* **For Static / Rigid Meshes**: Use Drei's `<Clone object={scene} />`.
* **For Skinned / Animated Characters**: Use Three.js `SkeletonUtils.clone(scene)`:

```tsx
import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export function AnimatedCharacterInstance({ position }: { position: [number, number, number] }) {
  const { scene, animations } = useGLTF('/models/character.glb');
  
  // Creates a unique skeleton and bone hierarchy for this instance
  const clonedScene = useMemo(() => SkeletonUtils.clone(scene), [scene]);

  return <primitive object={clonedScene} position={position} />;
}
```

---

## 5. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Model is gigantic or microscopic** | Model exported in different units (e.g. cm vs m) | Wrap in `<Resize size={targetUnits}>` or calculate scale with `Box3.getSize()` |
| **Model floats or clips underground** | Model origin is not at the feet | Wrap in `<Center top={false} bottom={true}>` |
| **Shadows disappear on animated character** | Frustum culling clipping bounding box of bones | Set `mesh.frustumCulled = false` on SkinnedMeshes |
| **Multiple instances move together** | Sharing same `scene` reference in memory | Use `<Clone />` or `SkeletonUtils.clone(scene)` |
| **Textures look washed out or dark** | Mismatched color spaces between multiple models | Ensure all textures have `colorSpace = THREE.SRGBColorSpace` |

---

## 6. Ready-Made Blueprints & References
* Working Blueprint: [examples/multi-gltf-composite-scene.tsx](./examples/multi-gltf-composite-scene.tsx)
* Blender Pipeline: [skills/blender-to-threejs-pipeline/SKILL.md](../blender-to-threejs-pipeline/SKILL.md)
* Responsive Bounds: [skills/r3f-responsive-viewports-bounds/SKILL.md](../r3f-responsive-viewports-bounds/SKILL.md)
