# Three.js Lighting & Shadow Systems

## 1. High-Quality Crisp Shadow Setup

```javascript
import * as THREE from 'three';

// 1. Enable on renderer
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 2. Configure Directional Light Shadow Camera
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(5, 12, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);

// Tightly fit shadow camera frustum (Crucial for sharpness!)
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 30;
sun.shadow.camera.left = -8;
sun.shadow.camera.right = 8;
sun.shadow.camera.top = 8;
sun.shadow.camera.bottom = -8;

// Prevent shadow acne artifacts
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.05; // Critical for curved meshes!
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.4));
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Shadows Pixelated & Blurry** | Shadow camera frustum too wide | Tighten `shadow.camera.left/right/top/bottom` to scene bounds |
| **Shadow Cut Off at Edges** | Shadow camera `far` plane too short | Increase `shadow.camera.far` or adjust light position |
| **Shadow Acne (Black Stripes)** | Self-shadowing precision error | Set `light.shadow.normalBias = 0.05` and `bias = -0.0001` |
| **Severe Frame Drop with Lights** | Too many shadow casters | Limit shadow casting lights to 1-2 maximum |

## 3. Connected Deep-Dive References
* Complete Lighting & Shadows: [01_threejs/04_lighting_and_shadows.md](../../01_threejs/04_lighting_and_shadows.md)
* Textures & Environment IBL: [01_threejs/05_textures_and_environments.md](../../01_threejs/05_textures_and_environments.md)
