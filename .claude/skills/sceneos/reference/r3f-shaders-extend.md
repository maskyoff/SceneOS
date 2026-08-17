# R3F Custom Shaders & `extend`

## 1. Declarative Shaders with `shaderMaterial`

```tsx
import * as THREE from 'three';
import { extend, useFrame } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import { useRef } from 'react';

const ColorWaveMaterial = shaderMaterial(
  { uTime: 0, uColorA: new THREE.Color('#1a2a6c'), uColorB: new THREE.Color('#fdbb2d') },
  `
    uniform float uTime;
    varying float vElevation;
    void main() {
      vec3 pos = position;
      float elevation = sin(pos.x * 3.0 + uTime * 2.0) * 0.25;
      pos.z += elevation;
      vElevation = elevation;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  `
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying float vElevation;
    void main() {
      gl_FragColor = vec4(mix(uColorA, uColorB, vElevation + 0.5), 1.0);
    }
  `
);

extend({ ColorWaveMaterial });

export function WavePlane() {
  const matRef = useRef<any>(null!);
  useFrame((_, delta) => { matRef.current.uTime += delta; });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[6, 6, 64, 64]} />
      <colorWaveMaterial ref={matRef} uColorA="royalblue" uColorB="hotpink" />
    </mesh>
  );
}
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **JSX Element Type Error** | Missing TypeScript intrinsic element | Add `declare global { namespace JSX { interface IntrinsicElements { ... } } }` |
| **Shader Not Recompiling on Edit** | Hot module reloading cached material | Assign unique key or refresh browser |
| **Uniform Value Mutation Ignored** | Mutating nested array without ref | Update uniform directly: `matRef.current.uTime = val` |

## 3. Connected Deep-Dive References
* Shaders & Extend Guide: [02_react_three_fiber/06_custom_shaders_and_extend.md](../../02_react_three_fiber/06_custom_shaders_and_extend.md)
* Three.js GLSL Shaders: [01_threejs/03_materials_and_shaders.md](../../01_threejs/03_materials_and_shaders.md)
