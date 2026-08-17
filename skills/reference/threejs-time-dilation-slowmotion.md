# Time Dilation, Slow Motion & Animation Scrubbing

Controlling the flow of time in 3D: speeding up, freezing, creating Matrix-style bullet-time slow motion, or binding animation keyframes directly to page scroll.

## 1. Global Time-Scale Controller

Scale delta-time across all procedural animations and physics:

```typescript
export class TimeController {
  public timeScale = 1.0; // 1.0 = normal, 0.1 = matrix slowmo, 0 = frozen

  public setSlowMotion(targetScale = 0.1, duration = 0.5) {
    gsap.to(this, { timeScale: targetScale, duration, ease: 'power2.out' });
  }

  public resetTime(duration = 0.5) {
    gsap.to(this, { timeScale: 1.0, duration, ease: 'power2.in' });
  }

  public getScaledDelta(rawDelta: number) {
    return rawDelta * this.timeScale;
  }
}
```

## 2. Bullet-Time Skeletal Slow Motion (`AnimationAction`)

Dynamically change the playback speed of skeletal animations:

```tsx
import { useEffect, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';

export function SlowMoCharacter({ isSlowMo }: { isSlowMo: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const { scene, animations } = useGLTF('/models/ninja.glb');
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    actions['JumpKick']?.play();
  }, [actions]);

  useFrame((_, delta) => {
    const targetScale = isSlowMo ? 0.05 : 1.0; // 5% speed in slow motion
    const action = actions['JumpKick'];
    if (action) {
      // Smoothly transition playback rate
      const currentScale = action.getEffectiveTimeScale();
      const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
      action.setEffectiveTimeScale(nextScale);
    }
  });

  return <primitive ref={group} object={scene} />;
}
```

## 3. Scroll-Scrubbing 3D Animations to Page Scroll

Directly scrub an `AnimationClip` forward and backward with user scroll position without auto-playing:

```tsx
import { useScroll, useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useEffect } from 'react';

export function ScrollScrubbedModel() {
  const group = useRef<THREE.Group>(null!);
  const scroll = useScroll();
  const { scene, animations } = useGLTF('/models/explode.glb');
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const action = actions['Explode'];
    if (action) {
      action.play();
      action.paused = true; // Pause auto-play; drive manually
    }
  }, [actions]);

  useFrame(() => {
    const action = actions['Explode'];
    if (action && action.getClip()) {
      const clipDuration = action.getClip().duration;
      // Map scroll offset (0 to 1) directly to animation timestamp:
      action.time = scroll.offset * clipDuration;
    }
  });

  return <primitive ref={group} object={scene} />;
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Animation Pauses / Jumps to End** | `action.clampWhenFinished` not set | Set `action.clampWhenFinished = true` and `action.loop = THREE.LoopOnce` |
| **Physics Explodes During Slow-Mo** | Variable physics timestep with large delta | Clamp physics sub-steps or multiply physics delta by `timeScale` |
| **Skeletal Mesh Twitches** | Multiple actions competing with same weight | Call `action.reset()` and set weights explicitly |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/bullet-time-slowmo-controller.tsx](./examples/bullet-time-slowmo-controller.tsx)
* Animation & Mixer: [01_threejs/07_animation_and_skeletons.md](../../01_threejs/07_animation_and_skeletons.md)
* Drei Loaders & Hooks: [03_drei_helpers/03_loaders_and_asset_hooks.md](../../03_drei_helpers/03_loaders_and_asset_hooks.md)
