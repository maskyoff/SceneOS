# Three.js Transparency Sorting & Depth Buffer Mastery

WebGL does not sort individual triangles within transparent objects. Without precise depth buffer flags, transparent planes (leaves, water, glass windows, particles) will flicker, disappear, or incorrectly occlude background objects.

## 1. The 3 Golden Rules of Transparency

### Rule 1: Foliage, Trees & Cutout Textures (Use `alphaTest`)
Never use `transparent: true` for grass, tree leaves, fences, or decals. Use binary alpha testing with standard depth writes:

```javascript
// ✅ Perfect for leaves, grass, chain-link fences:
const foliageMaterial = new THREE.MeshStandardMaterial({
  map: leafTexture,
  alphaTest: 0.5,       // Pixels with alpha < 0.5 are discarded entirely
  depthWrite: true,     // Writes to depth buffer like solid opaque mesh
  transparent: false,   // No expensive depth sorting needed!
  side: THREE.DoubleSide
});
```

### Rule 2: Volumetric Particles, Smoke, Fire & Glow (Use `depthWrite: false`)
When drawing overlapping soft particles or additive fire, disable depth writing so particles behind remain visible:

```javascript
// ✅ Perfect for smoke, fire, sparks, holographic UI:
const particleMaterial = new THREE.PointsMaterial({
  map: smokeTexture,
  transparent: true,
  opacity: 0.7,
  depthWrite: false,    // Particle doesn't block particles behind it
  blending: THREE.AdditiveBlending
});
```

### Rule 3: Layered Glass Windows & Water (Use `renderOrder`)
When glass surrounds an interior object or UI sits in front of 3D objects, explicitly set the draw order:

```javascript
// 1. Interior object renders first:
interiorMesh.renderOrder = 0;

// 2. Outer glass shell renders second:
outerGlassMesh.renderOrder = 1;
outerGlassMesh.material.depthWrite = false;
outerGlassMesh.material.transparent = true;
```

## 2. Eliminating Z-Fighting (Flickering Co-planar Surfaces)

When two planes share identical or nearly identical positions (e.g. roads on ground, wall decals):

1. **Polygon Offset**:
   ```javascript
   decalMaterial.polygonOffset = true;
   decalMaterial.polygonOffsetFactor = -1.0; // Pushes decal forward in depth buffer
   decalMaterial.polygonOffsetUnits = -4.0;
   ```
2. **Logarithmic Depth Buffer** (for massive scenes spanning 0.1m to 100,000m):
   ```javascript
   const renderer = new THREE.WebGLRenderer({ logarithmicDepthBuffer: true });
   ```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Leaves Disappear Behind Others** | Used `transparent: true` without alphaTest | Set `alphaTest: 0.5` and `transparent: false` |
| **Glass Window Hides Objects Inside** | Glass wrote to depth buffer first | Set `renderOrder = 1` on glass and `depthWrite: false` |
| **Road Decals Flickering on Ground** | Z-fighting with terrain plane | Add `polygonOffset: true, polygonOffsetFactor: -1.0` |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/foliage-and-glass-sorting.tsx](./examples/foliage-and-glass-sorting.tsx)
* Materials & Shaders: [01_threejs/03_materials_and_shaders.md](../../01_threejs/03_materials_and_shaders.md)
* Special Materials (Drei): [03_drei_helpers/05_special_materials_and_shaders.md](../../03_drei_helpers/05_special_materials_and_shaders.md)
