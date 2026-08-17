# Cinematic Camera Rigging & Motion

Capturing dynamic cinematic shots, roller-coaster path tours, third-person spring-damped following, and camera transitions.

## 1. Spline / Curve Path Camera Tour (`CatmullRomCurve3`)

Move a camera along a smooth 3D spline curve based on scroll or elapsed time:

```tsx
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function SplineCameraTour({ progress }: { progress: number }) {
  // 1. Define 3D curve path points
  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2, 10),
      new THREE.Vector3(8, 4, 6),
      new THREE.Vector3(6, 6, -4),
      new THREE.Vector3(-6, 3, -6),
      new THREE.Vector3(0, 2, 10) // Closed loop
    ], true);
  }, []);

  const _target = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame(({ camera }) => {
    // progress: 0.0 to 1.0 (from scroll or time)
    const positionOnCurve = curve.getPointAt(progress % 1);
    const lookAheadPoint = curve.getPointAt((progress + 0.02) % 1);

    camera.position.copy(positionOnCurve);
    camera.lookAt(lookAheadPoint);
  });

  return null;
}
```

## 2. Spring-Damped Third-Person Follow Rig

Prevent camera jitter when following physics characters:

```typescript
import * as THREE from 'three';
import { easing } from 'maath';

const _idealOffset = new THREE.Vector3(0, 3, 6);
const _idealLookAt = new THREE.Vector3(0, 1, 0);

export function updateFollowCamera(camera: THREE.Camera, targetPos: THREE.Vector3, delta: number) {
  // Compute desired world position
  const targetCamPos = targetPos.clone().add(_idealOffset);
  const targetLook = targetPos.clone().add(_idealLookAt);

  // Smoothly damp camera position & orientation
  easing.damp3(camera.position, targetCamPos, 0.2, delta);
  camera.lookAt(targetLook);
}
```

## 3. Procedural Camera Shake (Explosions / Impacts)

```typescript
export function triggerCameraShake(camera: THREE.Camera, intensity = 0.5) {
  const originalPos = camera.position.clone();
  let elapsed = 0;

  const shakeInterval = setInterval(() => {
    elapsed += 0.016;
    if (elapsed > 0.3) {
      camera.position.copy(originalPos);
      clearInterval(shakeInterval);
      return;
    }
    const decay = 1.0 - elapsed / 0.3;
    camera.position.x = originalPos.x + (Math.random() - 0.5) * intensity * decay;
    camera.position.y = originalPos.y + (Math.random() - 0.5) * intensity * decay;
  }, 16);
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Camera Flips Upside Down on Curve** | Frenet-Serret normal singularity | Use `camera.lookAt(pointOnCurve)` instead of manual quaternion matrix |
| **Camera Clips Inside Walls** | Missing occlusion raycasting | Cast ray from target to ideal camera position; if obstacle hit, clamp distance |
| **Jerky Follow on Physics Bodies** | Physics running on fixed tick vs render frame | Interpolate position using `easing.damp3` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/spline-camera-tour.tsx](./examples/spline-camera-tour.tsx)
* Cameras & Controls: [03_drei_helpers/01_cameras_and_controls.md](../../03_drei_helpers/01_cameras_and_controls.md)
* Core Architecture: [01_threejs/01_core_and_architecture.md](../../01_threejs/01_core_and_architecture.md)
