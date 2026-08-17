# Blender to Three.js / R3F Production Pipeline

The glTF 2.0 (`.glb` / `.gltf`) specification is the standard for web 3D. Follow these strict rules to ensure Blender models look identical in Three.js without scale bugs, broken animations, or black textures.

## 1. The Pre-Export Blender Checklist

1. **Apply All Transforms (`Ctrl + A -> All Transforms`)**:
   - Location `[0, 0, 0]`, Rotation `[0, 0, 0]`, Scale MUST be `[1.0, 1.0, 1.0]`.
   - *Why*: Unapplied scaling causes inverted physics colliders, broken bounding boxes, and lighting calculation errors.
2. **Push Animations to NLA Stash**:
   - In Blender's Dope Sheet / Action Editor, click **"Push Down"** on each action (Idle, Walk, Jump) into the Non-Linear Animation (NLA) track.
   - In glTF Export settings: Check **"Group by NLA Track"** and **"Export Animation"**.
3. **Clean Up Modifiers**:
   - Apply Mirror, Bevel, and Subsurf modifiers before export.
   - For rigged meshes, ensure the **Armature Modifier** is at the very top of the modifier stack.

## 2. PBR Texture Packing: The glTF ORM Standard

glTF 2.0 requires Roughness, Metalness, and Ambient Occlusion packed into **1 single RGB texture**:
* **Red Channel**: Ambient Occlusion (AO)
* **Green Channel**: Roughness (0 = smooth mirror, 1 = rough diffuse)
* **Blue Channel**: Metalness (0 = dielectric/plastic, 1 = pure metal)

```javascript
// In Three.js / R3F, assign the packed ORM texture:
material.aoMap = ormTexture;
material.roughnessMap = ormTexture;
material.metalnessMap = ormTexture;
material.aoMapIntensity = 1.0;
```

## 3. Fixing Inverted Normal Maps (OpenGL vs. DirectX)

Three.js uses **OpenGL normal format** (+Y green points Up). If normal maps were baked in DirectX (+Y green points Down), surfaces will look dented instead of embossed.

```javascript
// Solution A: Flip normal Y scale in Three.js / R3F:
material.normalScale.set(1, -1);

// Solution B: Compute MikkTSpace Tangents for complex organic models:
import { computeMikkTSpaceTangents } from 'three-stdlib';
computeMikkTSpaceTangents(geometry);
```

## 4. Color Management & sRGB Rules

```javascript
// Color/Diffuse/Albedo maps MUST be sRGB:
diffuseTexture.colorSpace = THREE.SRGBColorSpace;

// Normal, Roughness, Metalness, and ORM maps MUST remain Linear:
ormTexture.colorSpace = THREE.NoColorSpace;
normalTexture.colorSpace = THREE.NoColorSpace;
```

## 5. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Model Rotated 90° or Huge** | Blender Z-up vs Three.js Y-up | Check "+Y Up" in Blender glTF exporter |
| **Only 1 Animation Exports** | Actions not pushed to NLA | In Blender Action Editor, click "Push Down" for each action |
| **Roughness / Metalness Inverted** | Inverted texture channel | Ensure Green=Roughness, Blue=Metalness |
| **Draco Strips AO (uv2)** | Draco compression removing custom UVs | Add Draco config preserving `TEXCOORD_1` |

## 6. Ready-Made Blueprints & References
* Working Blueprint: [examples/gltf-loader-with-orm-and-tangents.ts](./examples/gltf-loader-with-orm-and-tangents.ts)
* GLTF Loaders Guide: [01_threejs/06_loaders_and_assets.md](../../01_threejs/06_loaders_and_assets.md)
* Textures & Color Spaces: [01_threejs/05_textures_and_environments.md](../../01_threejs/05_textures_and_environments.md)
