# Advanced GLSL Shaders & Visual Effects

Writing bespoke GLSL vertex and fragment shaders for Fresnel rim glow, sci-fi hologram dissolve transitions, and custom procedural aesthetics.

## 1. Mathematical Fresnel Rim Glow Shader

Highlights edges facing perpendicular to the camera lens:

```javascript
const FresnelShader = {
  uniforms: {
    uFresnelColor: { value: new THREE.Color('#38bdf8') },
    uBaseColor: { value: new THREE.Color('#030712') },
    uPower: { value: 2.5 }
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uFresnelColor;
    uniform vec3 uBaseColor;
    uniform float uPower;
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      
      // Mathematical Fresnel equation:
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), uPower);
      
      vec3 finalColor = mix(uBaseColor, uFresnelColor, fresnel);
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
```

## 2. Sci-Fi Dissolve / Burn Shader (Noise + Threshold)

Dissolves any 3D mesh into glowing embers:

```javascript
const DissolveShader = {
  uniforms: {
    uProgress: { value: 0.0 }, // 0 = solid, 1 = completely dissolved
    uEdgeColor: { value: new THREE.Color('#f43f5e') },
    uEdgeWidth: { value: 0.05 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uProgress;
    uniform vec3 uEdgeColor;
    uniform float uEdgeWidth;
    varying vec2 vUv;

    // Simple pseudo-random hash
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

    void main() {
      float noise = hash(vUv * 20.0);
      
      // Discard dissolved pixels:
      if (noise < uProgress) discard;

      // Glowing burn edge:
      float edge = step(noise, uProgress + uEdgeWidth);
      vec3 baseColor = vec3(0.2, 0.4, 0.8);
      vec3 finalColor = mix(baseColor, uEdgeColor * 3.0, edge);

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Fresnel Glow Inverted** | Inverted view vector | Use `viewDir = normalize(cameraPosition - worldPos)` or `-mvPosition.xyz` |
| **Dissolve Leaves Black Gaps** | Standard material depth writing | Use `transparent: false` + `discard` in fragment shader |
| **Shader Compilation Error on Mobile** | Missing precision specifier | Add `precision highp float;` at top of raw shaders |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/dissolve-and-fresnel-shaders.tsx](./examples/dissolve-and-fresnel-shaders.tsx)
* Materials & Shaders: [01_threejs/03_materials_and_shaders.md](../../01_threejs/03_materials_and_shaders.md)
* R3F Custom Shaders: [02_react_three_fiber/06_custom_shaders_and_extend.md](../../02_react_three_fiber/06_custom_shaders_and_extend.md)
