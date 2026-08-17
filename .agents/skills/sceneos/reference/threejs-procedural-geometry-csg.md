# Procedural Geometry, CSG Booleans & Ribbon Trails

## 1. Constructive Solid Geometry (CSG Boolean Operations)

Carve holes, cut windows, or combine solid geometries mathematically in real-time using CSG:

```tsx
import { Geometry, Base, Subtraction, Addition } from '@react-three/csg';

export function HollowArchStructure() {
  return (
    <mesh>
      <meshStandardMaterial color="#3b82f6" roughness={0.3} />
      <Geometry>
        {/* Base Solid Wall */}
        <Base>
          <boxGeometry args={[4, 4, 1]} />
        </Base>

        {/* Subtract Window Hole */}
        <Subtraction position={[0, 0.5, 0]}>
          <cylinderGeometry args={[1, 1, 1.2, 32]} />
        </Subtraction>

        {/* Subtract Doorway */}
        <Subtraction position={[0, -1.2, 0]}>
          <boxGeometry args={[1.5, 2, 1.2]} />
        </Subtraction>
      </Geometry>
    </mesh>
  );
}
```

## 2. Procedural Path Extrusion (`TubeGeometry`)

Generate 3D neon cables, vines, or roller-coaster tracks dynamically along spline curves:

```javascript
import * as THREE from 'three';

const path = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4, 0, 0),
  new THREE.Vector3(-2, 3, 2),
  new THREE.Vector3(2, -2, -2),
  new THREE.Vector3(4, 1, 0)
]);

// TubeGeometry(path, tubularSegments, radius, radialSegments, closed)
const tubeGeometry = new THREE.TubeGeometry(path, 64, 0.15, 16, false);
const tubeMesh = new THREE.Mesh(tubeGeometry, new THREE.MeshStandardMaterial({ color: 0x00ff88 }));
```

## 3. Dynamic Ribbon Trails (Sword Slashes & Motion Streaks)

Update dynamic position buffers per-frame without re-allocating geometry:

```typescript
export class RibbonTrail {
  private geometry: THREE.BufferGeometry;
  private positions: Float32Array;
  private maxPoints = 50;

  constructor(scene: THREE.Scene) {
    this.positions = new Float32Array(this.maxPoints * 3);
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const line = new THREE.Line(
      this.geometry,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
    );
    scene.add(line);
  }

  public addPoint(newPoint: THREE.Vector3) {
    // Shift old points back
    this.positions.copyWithin(3, 0, (this.maxPoints - 1) * 3);
    // Insert new point at head
    this.positions[0] = newPoint.x;
    this.positions[1] = newPoint.y;
    this.positions[2] = newPoint.z;

    this.geometry.attributes.position.needsUpdate = true;
  }
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **CSG Boolean Geometry Disappears** | Non-manifold / open mesh geometry | Ensure all CSG source meshes are closed solids with valid normals |
| **Tube Geometry Self-Intersecting** | Radius too large for sharp spline curves | Decrease `radius` or increase spline curve segment count |
| **Ribbon Trail Lagging on GPU** | Re-creating BufferGeometry every frame | Mutate pre-allocated `Float32Array` and set `needsUpdate = true` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/csg-boolean-and-ribbon-trail.tsx](./examples/csg-boolean-and-ribbon-trail.tsx)
* Geometries & Buffers: [01_threejs/02_geometries_and_buffers.md](../../01_threejs/02_geometries_and_buffers.md)
* Performance & Instancing: [03_drei_helpers/06_performance_and_instances.md](../../03_drei_helpers/06_performance_and_instances.md)
