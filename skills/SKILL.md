---
name: sceneos
description: "Use when the user wants to build, design, animate, light, compose, optimize, audit, or debug any 3D web experience, Three.js scene, React Three Fiber (R3F) application, WebGPU canvas, or GLTF asset. Covers 3D heroes, product showcases, physics, shaders, post-processing, audio visualizers, camera rigs, character animation, mobile performance, and WebXR. Not for backend-only or non-3D tasks."
argument-hint: "[command] [target]"
user-invocable: true
allowed-tools:
  - Bash(npx sceneos *)
  - Bash(node skills/scripts/*)
license: Apache 2.0
---

# SceneOS — 3D Web & React Three Fiber Engine

SceneOS provides rules, reference guides, and code blueprints for building modern 3D web applications using Three.js (r160+), React Three Fiber (v8/v9), @react-three/drei, WebGPU (TSL), and @react-three/rapier.

Core principles:
- Build complete 3D scenes with proper lighting, materials, and camera positioning.
- Target 60/120 FPS by mutating object references directly. Never call React state setters inside frame loops.
- Use modern color management (AgXToneMapping and SRGBColorSpace) and soft contact shadows.
- Always normalize 3D model scale and position before adding them to a scene.

---

## Setup

1. Check `package.json` to identify installed Three.js and React Three Fiber versions.
2. Read the matching reference guide from the Commands Table below before writing code.
3. Apply the Core Rules before generating 3D components.

---

## Core Rules

1. **Never call setState in useFrame**:
   Calling state setters inside `useFrame` causes continuous React re-renders. Mutate Three.js object properties directly:
   ```tsx
   useFrame((_, delta) => {
     meshRef.current.rotation.y += delta * 0.5;
   });
   ```

2. **Always clamp Canvas DPR**:
   Set `dpr={[1, 2]}` on `<Canvas>` to prevent performance drops and overheating on mobile and Retina screens:
   ```tsx
   <Canvas dpr={[1, 2]} camera={{ position: [0, 2, 5], fov: 45 }}>
   ```

3. **Warm up shaders upfront**:
   Add `<Preload all />` inside `<Suspense>` so the GPU compiles materials before the user interacts:
   ```tsx
   <Suspense fallback={<LoadingScreen />}>
     <Scene />
     <Preload all />
   </Suspense>
   ```

4. **Normalize GLTF model scale and origin**:
   Wrap imported models in `<Resize>` and `<Center bottom>` to fix arbitrary dimensions and offsets:
   ```tsx
   <Resize size={2.5}>
     <Center top={false} bottom={true}>
       <primitive object={gltf.scene} />
     </Center>
   </Resize>
   ```

5. **Set modern tone mapping and color space**:
   ```tsx
   <Canvas gl={{ toneMapping: THREE.AgXToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
   ```

---

## Commands and Reference Playbooks

| Command | Argument | Reference Guide | Purpose |
| :--- | :--- | :--- | :--- |
| **/sceneos compose** | `[glb-path]` | [`reference/r3f-gltf-scene-composition.md`](./reference/r3f-gltf-scene-composition.md) | Multi-model assembly, auto-scaling, and bone sockets |
| **/sceneos stage** | `[preset]` | [`reference/drei-staging-environment.md`](./reference/drei-staging-environment.md) | Studio lighting, `<Stage>`, `<Environment>`, and `<ContactShadows>` |
| **/sceneos lighting** | `[type]` | [`reference/threejs-lighting-hdr-pipeline.md`](./reference/threejs-lighting-hdr-pipeline.md) | AgX tone mapping, 3-point lighting, and HDR maps |
| **/sceneos shadows** | `[light]` | [`reference/threejs-lighting-shadows.md`](./reference/threejs-lighting-shadows.md) | Directional shadows, camera frustum, and bias fixes |
| **/sceneos physics** | `[engine]` | [`reference/r3f-physics-rapier.md`](./reference/r3f-physics-rapier.md) | Rapier WASM physics, colliders, and character controllers |
| **/sceneos postprocessing**| `[effects]` | [`reference/r3f-postprocessing.md`](./reference/r3f-postprocessing.md) | Bloom, depth of field, ambient occlusion, and vignette |
| **/sceneos shader** | `[glsl]` | [`reference/r3f-shaders-extend.md`](./reference/r3f-shaders-extend.md) | Custom GLSL shaders with `extend` and `shaderMaterial` |
| **/sceneos webgpu** | `[tsl]` | [`reference/threejs-webgpu-tsl.md`](./reference/threejs-webgpu-tsl.md) | WebGPU renderer, node materials, and compute shaders |
| **/sceneos fx** | `[effect]` | [`reference/threejs-pro-shaders-fx.md`](./reference/threejs-pro-shaders-fx.md) | Fresnel rim lighting, dissolve effects, and toon shading |
| **/sceneos responsive** | `[viewport]` | [`reference/r3f-responsive-viewports-bounds.md`](./reference/r3f-responsive-viewports-bounds.md) | Mobile portrait FOV adaptation and auto-framing |
| **/sceneos animation** | `[clip]` | [`reference/threejs-animation.md`](./reference/threejs-animation.md) | Animation mixer, cross-fading, bones, and morphs |
| **/sceneos timeline** | `[track]` | [`reference/r3f-theatrejs-cinematic-studio.md`](./reference/r3f-theatrejs-cinematic-studio.md) | Theatre.js visual timeline editor |
| **/sceneos camera** | `[rig]` | [`reference/threejs-cinematic-camera-rigs.md`](./reference/threejs-cinematic-camera-rigs.md) | Spline camera tours and follow camera rigs |
| **/sceneos damp** | `[target]` | [`reference/r3f-math-animation-maath.md`](./reference/r3f-math-animation-maath.md) | Smooth animation damping with Maath |
| **/sceneos optimize** | `[target]` | [`reference/r3f-mobile-optimization.md`](./reference/r3f-mobile-optimization.md) | Mobile battery saving and tab visibility pause |
| **/sceneos batch** | `[meshes]` | [`reference/threejs-batched-mesh.md`](./reference/threejs-batched-mesh.md) | Single draw call rendering with `BatchedMesh` |
| **/sceneos state** | `[store]` | [`reference/r3f-state-zustand.md`](./reference/r3f-state-zustand.md) | Decoupling game loops from React state with Zustand |
| **/sceneos multiview** | `[canvas]` | [`reference/r3f-multi-view-portals.md`](./reference/r3f-multi-view-portals.md) | Rendering multiple views on a single canvas |
| **/sceneos materials** | `[pbr]` | [`reference/threejs-materials-shaders.md`](./reference/threejs-materials-shaders.md) | Physical materials (glass, clearcoat) and shader modifications |
| **/sceneos loaders** | `[asset]` | [`reference/threejs-loaders-assets.md`](./reference/threejs-loaders-assets.md) | Loading GLTF, Draco, KTX2, and progress tracking |
| **/sceneos preload** | `[scene]` | [`reference/r3f-prerender-loading-pipeline.md`](./reference/r3f-prerender-loading-pipeline.md) | Shader pre-compilation and loading screens |
| **/sceneos debug** | `[gizmo]` | [`reference/r3f-debug-gizmos-stats.md`](./reference/r3f-debug-gizmos-stats.md) | Visual gizmos, transform controls, and FPS stats |
| **/sceneos leva** | `[panel]` | [`reference/r3f-ui-controls-leva.md`](./reference/r3f-ui-controls-leva.md) | GUI parameter tuning with Leva |
| **/sceneos audio** | `[source]` | [`reference/r3f-audio-reactive.md`](./reference/r3f-audio-reactive.md) | Web Audio API visualizers and shader uniforms |
| **/sceneos webxr** | `[device]` | [`reference/r3f-webxr-spatial.md`](./reference/r3f-webxr-spatial.md) | VR and AR setups with @react-three/xr |
| **/sceneos audit** | `[path]` | `Bash(npx sceneos audit [path])` | Scanner for 3D performance anti-patterns |
| **/sceneos setup** | `[project]` | [`reference/vite-r3f-project-setup.md`](./reference/vite-r3f-project-setup.md) | Vite, React, TypeScript, and GLSL starter template |

---

## Design Heuristics

1. **Composition**:
   - Keep a clear focal object with balanced negative space around it.
   - Leave room for typography and HTML overlays when designing 3D website heroes.
2. **Lighting**:
   - Key light: intensity 1.5–2.0 with soft shadows.
   - Fill light: intensity 0.4–0.8 for shadow softening.
   - Rim light: intensity 1.0–2.0 from behind to separate the object from the background.
   - Environment map: intensity 0.3–0.5 for realistic reflections.
3. **Materials**:
   - Use `MeshStandardMaterial` or `MeshPhysicalMaterial`.
   - Set roughness (0.2–0.4) and metalness (0.6–0.9) for clean metallic/tech surfaces.
   - For glass, set `transmission: 0.95`, `ior: 1.5`, `thickness: 1.2`, and `clearcoat: 1.0`.

---

## Asset Tools

Located in `skills/scripts/`:

```bash
# Compress GLB models with Draco and WebP
node skills/scripts/optimize-model.js model.glb model-compressed.glb

# Generate React component from GLB
node skills/scripts/generate-gltf-component.js model.glb src/components/Model.tsx

# Setup Draco WASM decoders
node skills/scripts/setup-draco-decoders.js

# Check estimated GPU VRAM usage
node skills/scripts/vram-calculator.js
```
