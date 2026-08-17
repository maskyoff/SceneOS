# Three.js Geometries & Buffer Management

## 1. Built-in Primitives Reference

```javascript
import * as THREE from 'three';

const box = new THREE.BoxGeometry(1, 1, 1);
const sphere = new THREE.SphereGeometry(1, 32, 16);
const plane = new THREE.PlaneGeometry(10, 10);
const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 2, 32);
const torusKnot = new THREE.TorusKnotGeometry(1, 0.3, 128, 32);
```

## 2. Custom Low-Level `BufferGeometry`

```javascript
const customGeo = new THREE.BufferGeometry();

// 4 Vertices for Quad (x, y, z)
const positions = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
const normals = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
const uvs = new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]);
const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

customGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
customGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
customGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
customGeo.setIndex(new THREE.BufferAttribute(indices, 1));
customGeo.computeBoundingSphere();
```

## 3. High-Capacity `InstancedMesh` (1 Draw Call)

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

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Custom Geometry Invisible** | Missing `computeBoundingSphere()` | Call `geo.computeBoundingSphere()` for camera frustum culling |
| **Normals Black / Flat** | Missing vertex normals | Call `geo.computeVertexNormals()` |
| **InstancedMesh Not Updating** | `needsUpdate` flag not set | Set `instancedMesh.instanceMatrix.needsUpdate = true` |
| **Memory Leak** | Geometry not disposed | Call `geometry.dispose()` on removal |

## 5. Connected Deep-Dive References
* Complete Geometries Guide: [01_threejs/02_geometries_and_buffers.md](../../01_threejs/02_geometries_and_buffers.md)
* Performance & Disposal: [01_threejs/11_performance_and_debugging.md](../../01_threejs/11_performance_and_debugging.md)
