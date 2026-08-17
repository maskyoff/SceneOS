# SkinnedMesh Shadows, Morph Targets & Procedural Bones

## 1. Fixing Disappearing Shadows on Animated Characters

Three.js computes the bounding box of a `SkinnedMesh` at rest. When bones animate outside that bounding box, Three.js frustum-culls the mesh or its shadow, causing character shadows to vanish or flicker.

```javascript
// ✅ Fix 1: Disable frustum culling on animated character meshes:
model.traverse((child) => {
  if (child.isSkinnedMesh) {
    child.frustumCulled = false; // Prevents shadow from vanishing during jumps/runs!
    child.castShadow = true;
    child.receiveShadow = true;
  }
});
```

## 2. Smooth Facial Morph Targets (Blendshapes & Visemes)

Control facial expressions (smile, blink, speech visemes) via `morphTargetInfluences`:

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';

export function FacialAvatar({ mesh }: { mesh: THREE.Mesh }) {
  useFrame((state, delta) => {
    if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return;

    // 1. Natural Eye Blink Cycle
    const blinkIdx = mesh.morphTargetDictionary['eyeBlinkLeft'];
    const blinkValue = Math.sin(state.clock.elapsedTime * 3) > 0.95 ? 1.0 : 0.0;
    if (blinkIdx !== undefined) {
      easing.damp(mesh.morphTargetInfluences, blinkIdx, blinkValue, 0.05, delta);
    }

    // 2. Speech Viseme / Smile
    const smileIdx = mesh.morphTargetDictionary['mouthSmile'];
    if (smileIdx !== undefined) {
      easing.damp(mesh.morphTargetInfluences, smileIdx, 0.8, 0.2, delta);
    }
  });

  return null;
}
```

## 3. Procedural Head/Neck Bone Look-At Tracking

Override a character's neck or head bone to track the mouse while a walking animation continues playing:

```typescript
export function applyHeadTracking(headBone: THREE.Bone, targetPos: THREE.Vector3) {
  // Rotate head bone toward target position in world space
  const _v1 = new THREE.Vector3();
  headBone.getWorldPosition(_v1);
  headBone.lookAt(targetPos);
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Shadows Clip When Character Jumps** | Skinned mesh bounding box out of frustum | Set `skinnedMesh.frustumCulled = false` |
| **Morph Targets Not Moving** | Target names case-sensitive | Inspect `Object.keys(mesh.morphTargetDictionary)` |
| **Head Tracking Snaps Abruptly** | Direct quaternion assignment | Smooth bone rotation with `quaternion.slerp()` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/morph-viseme-and-bone-rig.tsx](./examples/morph-viseme-and-bone-rig.tsx)
* Animation & Skeletons: [01_threejs/07_animation_and_skeletons.md](../../01_threejs/07_animation_and_skeletons.md)
* Loaders & Assets: [01_threejs/06_loaders_and_assets.md](../../01_threejs/06_loaders_and_assets.md)
