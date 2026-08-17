# Three.js Core Engine & WebGL Architecture

Three.js operates on a **Right-Handed Coordinate System** (+X: Right, +Y: Up, +Z: Out toward camera). Units are meters; angles are radians.

## 1. Full Production Scene Boilerplate

```javascript
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a10);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 6);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace; // Critical for true colors
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(5, 10, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.normalBias = 0.05; // Prevents shadow acne
scene.add(dirLight, new THREE.AmbientLight(0xffffff, 0.4));

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  renderer.render(scene, camera);
}
animate();
```

## 2. Instanced Rendering (`InstancedMesh`)

Render 10,000+ objects in **1 draw call**:

```javascript
const count = 5000;
const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
const material = new THREE.MeshStandardMaterial({ roughness: 0.3 });
const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
const dummy = new THREE.Object3D();
const color = new THREE.Color();

for (let i = 0; i < count; i++) {
  dummy.position.set((Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50, (Math.random() - 0.5) * 50);
  dummy.updateMatrix();
  instancedMesh.setMatrixAt(i, dummy.matrix);
  instancedMesh.setColorAt(i, color.setHSL(Math.random(), 0.8, 0.5));
}
instancedMesh.instanceMatrix.needsUpdate = true;
scene.add(instancedMesh);
```

## 3. GPU Memory Disposal Pattern

```javascript
function disposeHierarchy(node) {
  if (!node) return;
  if (node.geometry) node.geometry.dispose();
  if (node.material) {
    const clean = (mat) => {
      ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'envMap'].forEach((k) => mat[k]?.dispose());
      mat.dispose();
    };
    Array.isArray(node.material) ? node.material.forEach(clean) : clean(node.material);
  }
  while (node.children?.length > 0) {
    const child = node.children[0];
    node.remove(child);
    disposeHierarchy(child);
  }
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Washed-out / Dark Textures** | Wrong color space | Set `texture.colorSpace = THREE.SRGBColorSpace` for diffuse maps |
| **Shadow Acne / Striping** | Self-shadowing on curved surfaces | Set `light.shadow.normalBias = 0.05` |
| **Memory Leaks / Crashes** | Textures not disposed on page change | Run `disposeHierarchy()` on unmount |
| **Z-Fighting / Flickering** | Near plane too close to 0 (`near: 0.0001`) | Set `camera.near = 0.1` or `0.5` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/vanilla-threejs-boilerplate.ts](./examples/vanilla-threejs-boilerplate.ts)
* Core & Pipeline: [01_threejs/01_core_and_architecture.md](../../01_threejs/01_core_and_architecture.md)
* BufferGeometry: [01_threejs/02_geometries_and_buffers.md](../../01_threejs/02_geometries_and_buffers.md)
* Materials & Shaders: [01_threejs/03_materials_and_shaders.md](../../01_threejs/03_materials_and_shaders.md)
* Lights & Shadows: [01_threejs/04_lighting_and_shadows.md](../../01_threejs/04_lighting_and_shadows.md)
* Loaders & Draco: [01_threejs/06_loaders_and_assets.md](../../01_threejs/06_loaders_and_assets.md)
* Disposal: [01_threejs/11_performance_and_debugging.md](../../01_threejs/11_performance_and_debugging.md)
