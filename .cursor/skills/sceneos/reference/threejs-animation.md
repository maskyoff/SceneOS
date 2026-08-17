# Three.js Animation System & Skeletons

## 1. Skeletal Animation Playback & Cross-Fading

```javascript
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

let mixer = null;
const actions = {};
let currentAction = null;

new GLTFLoader().load('/models/character.glb', (gltf) => {
  scene.add(gltf.scene);
  mixer = new THREE.AnimationMixer(gltf.scene);
  gltf.animations.forEach((clip) => {
    actions[clip.name] = mixer.clipAction(clip);
  });
  if (actions['Idle']) {
    currentAction = actions['Idle'];
    currentAction.play();
  }
});

function transitionTo(name, duration = 0.5) {
  const nextAction = actions[name];
  if (!nextAction || nextAction === currentAction) return;
  nextAction.reset().fadeIn(duration).play();
  if (currentAction) currentAction.fadeOut(duration);
  currentAction = nextAction;
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  if (mixer) mixer.update(clock.getDelta());
  renderer.render(scene, camera);
}
animate();
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Animation Not Playing** | Missing `mixer.update(delta)` in loop | Always update mixer with `clock.getDelta()` in requestAnimationFrame |
| **Model Twisting During Transition** | Action not reset before fade in | Call `nextAction.reset().fadeIn(duration).play()` |
| **Mesh Snapping on Loop** | Keyframe timestamps not matching | Set `action.clampWhenFinished = true` for non-looping animations |

## 3. Connected Deep-Dive References
* Animation & Skeletons Guide: [01_threejs/07_animation_and_skeletons.md](../../01_threejs/07_animation_and_skeletons.md)
* R3F useAnimations Hook: [03_drei_helpers/03_loaders_and_asset_hooks.md](../../03_drei_helpers/03_loaders_and_asset_hooks.md)
