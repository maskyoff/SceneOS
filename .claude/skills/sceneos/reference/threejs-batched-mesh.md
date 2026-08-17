# `THREE.BatchedMesh`: Multi-Geometry 1-Draw-Call Rendering

`THREE.BatchedMesh` is the modern successor to geometry merging and `InstancedMesh`. While `InstancedMesh` requires **identical geometries**, `BatchedMesh` renders **hundreds of completely different geometries** sharing a material in **1 single draw call**.

## 1. Mesh Types Comparison & Decision Matrix

| Type | Geometries | Materials | Draw Calls | Transform Flexibility |
| :--- | :--- | :--- | :--- | :--- |
| `THREE.Mesh` | 1 Unique | 1 Unique | 1 per mesh | Full independent transforms |
| `THREE.InstancedMesh` | 1 Identical | 1 Shared | **1 total** | Per-instance Matrix4 transform |
| **`THREE.BatchedMesh`** | **N Different** | 1 Shared | **1 total** | Per-geometry Matrix4 + visibility |

## 2. Setting Up `THREE.BatchedMesh`

```javascript
import * as THREE from 'three';

// 1. Estimate total capacities
const maxGeometries = 100;
const maxVertexCount = 50000;
const maxIndexCount = 100000;
const material = new THREE.MeshStandardMaterial({ roughness: 0.3 });

// 2. Instantiate BatchedMesh
const batchedMesh = new THREE.BatchedMesh(
  maxGeometries,
  maxVertexCount,
  maxIndexCount,
  material
);

// 3. Define various unique geometries
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const sphereGeo = new THREE.SphereGeometry(0.8, 16, 16);
const coneGeo = new THREE.ConeGeometry(0.6, 1.5, 16);

// 4. Add geometries into batch and receive unique Geometry IDs
const boxId = batchedMesh.addGeometry(boxGeo);
const sphereId = batchedMesh.addGeometry(sphereGeo);
const coneId = batchedMesh.addGeometry(coneGeo);

// 5. Position and transform individual instances
const matrix = new THREE.Matrix4();

matrix.setPosition(-3, 0, 0);
batchedMesh.setMatrixAt(boxId, matrix);

matrix.setPosition(0, 0, 0);
batchedMesh.setMatrixAt(sphereId, matrix);

matrix.setPosition(3, 0, 0);
batchedMesh.setMatrixAt(coneId, matrix);

// Toggle visibility of specific geometry inside batch:
batchedMesh.setVisibleAt(boxId, true);

scene.add(batchedMesh);
```

## 3. Dynamic Runtime Updates in Frame Loop

```javascript
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();

  // Move sphere dynamically inside 1 draw call:
  matrix.setPosition(0, Math.sin(time * 2) * 1.5, 0);
  batchedMesh.setMatrixAt(sphereId, matrix);

  renderer.render(scene, camera);
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Error: Vertex buffer overflow`** | `maxVertexCount` too small | Sum all child vertex counts and increase `maxVertexCount` |
| **Objects Not Frustum Culled** | Batched bounding box uninitialized | Call `batchedMesh.computeBoundingSphere()` after adding geometries |
| **Different Textures Needed** | BatchedMesh shares 1 material | Use a **Texture Atlas** containing all sub-textures |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/batched-mesh-city-generator.ts](./examples/batched-mesh-city-generator.ts)
* Instancing Guide: [03_drei_helpers/06_performance_and_instances.md](../../03_drei_helpers/06_performance_and_instances.md)
* Performance Tuning: [01_threejs/11_performance_and_debugging.md](../../01_threejs/11_performance_and_debugging.md)
