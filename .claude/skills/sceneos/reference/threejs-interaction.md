# Three.js Interaction, Raycasting & Controls

## 1. Precise Raycasting (Mouse & Touch Picking)

```javascript
import * as THREE from 'three';

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

function checkIntersections(camera, interactables) {
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(interactables, false);
  return hits.length > 0 ? hits[0].object : null;
}
```

## 2. OrbitControls (Smooth Damping & Limits)

```javascript
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 2;
controls.maxDistance = 30;
controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent camera underground
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Raycast Coordinates Off** | Canvas not full window size | Normalize NDC using `canvas.getBoundingClientRect()` instead of `window` |
| **OrbitControls Stutters / Jumps** | Missing `controls.update()` in loop | Always call `controls.update()` when `enableDamping: true` |
| **Raycast Lag with High-Poly Models** | Testing 100k+ polygons per mouse move | Raycast low-poly invisible bounding box meshes instead |

## 4. Connected Deep-Dive References
* Interaction & Raycasting Guide: [01_threejs/08_interaction_and_controls.md](../../01_threejs/08_interaction_and_controls.md)
* Declarative R3F Events: [02_react_three_fiber/03_events_and_pointer_interactions.md](../../02_react_three_fiber/03_events_and_pointer_interactions.md)
