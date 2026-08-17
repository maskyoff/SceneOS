# Three.js WebGPU & Three.js Shading Language (TSL)

WebGPU enables modern low-overhead graphics and GPU **Compute Shaders**. TSL allows writing shaders in JS/TS that compile seamlessly to both **WGSL** and **GLSL**.

## 1. Quick Setup & WebGPURenderer

```javascript
import * as THREE from 'three/webgpu';
import { color, time, oscSine, uniform, Fn, vec3 } from 'three/tsl';

// Async initialization is strictly required for WebGPU!
const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
await renderer.init();
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 5);
```

## 2. Procedural Shaders with TSL Node Materials

```javascript
const material = new THREE.MeshStandardNodeMaterial({ roughness: 0.2, metalness: 0.8 });

// Dynamic Color Animation Node
const colorA = color(0x00ff88);
const colorB = color(0x0066ff);
const wave = oscSine(time.mul(2.0));
material.colorNode = THREE.mix(colorA, colorB, wave);

// Vertex Displacement Node
material.positionNode = Fn(() => {
  const p = THREE.positionLocal;
  const displacement = oscSine(p.x.mul(4.0).add(time)).mul(0.25);
  return p.add(vec3(0, displacement, 0));
})();

const mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.3, 128, 32), material);
scene.add(mesh);
```

## 3. WebGPU Compute Shaders in TSL

```javascript
import { instancedArray, Fn, instanceIndex, vec3 } from 'three/tsl';

const count = 50000;
const positionBuffer = instancedArray(count, 'vec3');

const computeParticles = Fn(() => {
  const pos = positionBuffer.element(instanceIndex);
  pos.y.addAssign(0.02);
})().compute(count);

function animate() {
  requestAnimationFrame(animate);
  renderer.compute(computeParticles);
  renderer.render(scene, camera);
}
animate();
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`TypeError: Cannot read properties of undefined`** | Missing `await renderer.init()` | Always `await renderer.init()` before creating nodes/meshes |
| **Import Error on TSL Functions** | Imported from `three` instead of `three/tsl` | Import node utilities from `three/tsl` and renderer from `three/webgpu` |
| **Fallback to WebGL2 on Older Browsers** | Device doesn't support WebGPU | `WebGPURenderer` auto-falls back to WebGL2 if initialized properly |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/webgpu-particle-compute.ts](./examples/webgpu-particle-compute.ts)
* WebGPU & TSL Guide: [01_threejs/10_webgpu_and_tsl.md](../../01_threejs/10_webgpu_and_tsl.md)
* Core Architecture: [01_threejs/01_core_and_architecture.md](../../01_threejs/01_core_and_architecture.md)
