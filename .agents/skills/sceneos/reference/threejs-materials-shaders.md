# Three.js Materials & Custom GLSL Shaders

## 1. Advanced PBR Glass (`MeshPhysicalMaterial`)

```javascript
const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  transmission: 0.95,      // Transparency pass-through (0 to 1)
  opacity: 1.0,
  transparent: true,
  roughness: 0.1,
  ior: 1.5,                // Index of Refraction (Glass = 1.5, Water = 1.33)
  thickness: 1.2,          // Internal depth for refraction
  clearcoat: 1.0,          // Glossy coat on top
  clearcoatRoughness: 0.1,
  attenuationColor: new THREE.Color(0x88ccff),
  attenuationDistance: 0.5
});
```

## 2. Custom GLSL `ShaderMaterial`

```javascript
const customWaveMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(0x00ff88) },
    uColorB: { value: new THREE.Color(0x0066ff) }
  },
  vertexShader: `
    uniform float uTime;
    varying vec2 vUv;
    varying float vElevation;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float elevation = sin(pos.x * 4.0 + uTime * 2.0) * 0.2;
      pos.z += elevation;
      vElevation = elevation;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec2 vUv;
    varying float vElevation;
    void main() {
      vec3 col = mix(uColorA, uColorB, vElevation + 0.5);
      gl_FragColor = vec4(col, 1.0);
    }
  `
});
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Material Appears Pitch Black** | No lights in scene with standard material | Add `DirectionalLight` or `AmbientLight` |
| **Glass Refraction Not Visible** | Missing environment map background | Assign an HDRI environment map to `scene.environment` |
| **Transparent Meshes Sorting Bug** | Depth sorting conflict | Set `depthWrite: false` or adjust `renderOrder` on overlays |
| **Shader Compilation Error** | GLSL precision / type mismatch | Ensure float literals have decimals (e.g., `1.0` not `1`) |

## 4. Connected Deep-Dive References
* Complete Materials & Shaders: [01_threejs/03_materials_and_shaders.md](../../01_threejs/03_materials_and_shaders.md)
* WebGPU Node Materials: [01_threejs/10_webgpu_and_tsl.md](../../01_threejs/10_webgpu_and_tsl.md)
