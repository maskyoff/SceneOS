---
name: sceneos
description: "Use when the user wants to build, design, animate, light, compose, optimize, audit, or debug any 3D web experience, Three.js scene, React Three Fiber (R3F) application, WebGPU canvas, or GLTF asset. Covers 3D heroes, product showcases, physics, shaders, post-processing, audio visualizers, camera rigs, character animation, mobile performance, and WebXR. Not for backend-only or non-3D tasks."
argument-hint: "[command] [target]"
user-invocable: true
allowed-tools:
  - Bash(npx sceneos *)
  - Bash(node .claude/skills/sceneos/scripts/*)
license: Apache 2.0
---

# SceneOS — 3D Web & React Three Fiber Engine (Claude Code Edition)

SceneOS gives Claude Code the domain rules, reference playbooks, and blueprints needed to write high-performance 3D web applications with Three.js (r160+), React Three Fiber (v8/v9), @react-three/drei, WebGPU (TSL), and @react-three/rapier.

---

## Claude Execution Protocol

When invoked via slash command or a natural 3D prompt:
1. Identify the requested 3D feature in the Commands Table below.
2. Read the referenced markdown playbook in `.claude/skills/sceneos/reference/` before generating code.
3. Check `.claude/skills/sceneos/examples/` for matching type-safe blueprints.
4. Enforce the Core Rules without exception.

---

## Core Rules

1. **Never call setState in useFrame**:
   Mutate Three.js object properties directly via refs to maintain 60/120 FPS:
   ```tsx
   useFrame((_, delta) => {
     meshRef.current.rotation.y += delta * 0.5;
   });
   ```

2. **Always clamp Canvas DPR**:
   Set `dpr={[1, 2]}` on `<Canvas>` to prevent thermal throttling on Retina and mobile screens:
   ```tsx
   <Canvas dpr={[1, 2]} camera={{ position: [0, 2, 5], fov: 45 }}>
   ```

3. **Warm up shaders upfront**:
   Append `<Preload all />` inside `<Suspense>` to compile GPU pipelines before user interaction:
   ```tsx
   <Suspense fallback={<LoadingHUD />}>
     <Scene />
     <Preload all />
   </Suspense>
   ```

4. **Normalize GLTF model scale and origin**:
   Wrap imported models in `<Resize>` and `<Center bottom>`:
   ```tsx
   <Resize size={2.5}>
     <Center top={false} bottom={true}>
       <primitive object={gltf.scene} />
     </Center>
   </Resize>
   ```

5. **Color Management and Tone Mapping**:
   ```tsx
   <Canvas gl={{ toneMapping: THREE.AgXToneMapping, outputColorSpace: THREE.SRGBColorSpace }}>
   ```

---

## Commands Table

| Command | Reference Playbook | Purpose |
| :--- | :--- | :--- |
| **`/sceneos compose`** | `reference/r3f-gltf-scene-composition.md` | Multi-GLTF scene assembly, auto-scaling, and bone sockets |
| **`/sceneos stage`** | `reference/drei-staging-environment.md` | Studio lighting, `<Stage>`, `<Environment>`, and `<ContactShadows>` |
| **`/sceneos lighting`** | `reference/threejs-lighting-hdr-pipeline.md` | AgX tone mapping, 3-point lighting, and HDR maps |
| **`/sceneos shadows`** | `reference/threejs-lighting-shadows.md` | Directional shadows, camera frustum, and bias fixes |
| **`/sceneos physics`** | `reference/r3f-physics-rapier.md` | Rapier WASM physics, colliders, and character controllers |
| **`/sceneos postprocessing`** | `reference/r3f-postprocessing.md` | Bloom, depth of field, ambient occlusion, and vignette |
| **`/sceneos shader`** | `reference/r3f-shaders-extend.md` | Custom GLSL shaders with `extend` and `shaderMaterial` |
| **`/sceneos webgpu`** | `reference/threejs-webgpu-tsl.md` | WebGPU renderer, node materials, and compute shaders |
| **`/sceneos fx`** | `reference/threejs-pro-shaders-fx.md` | Fresnel rim lighting, dissolve effects, and toon shading |
| **`/sceneos responsive`** | `reference/r3f-responsive-viewports-bounds.md` | Mobile portrait FOV adaptation and auto-framing |
| **`/sceneos animation`** | `reference/threejs-animation.md` | Animation mixer, cross-fading, bones, and morphs |
| **`/sceneos timeline`** | `reference/r3f-theatrejs-cinematic-studio.md` | Theatre.js visual timeline editor |
| **`/sceneos camera`** | `reference/threejs-cinematic-camera-rigs.md` | Spline camera tours and follow camera rigs |
| **`/sceneos damp`** | `reference/r3f-math-animation-maath.md` | Smooth animation damping with Maath |
| **`/sceneos optimize`** | `reference/r3f-mobile-optimization.md` | Mobile battery saving and tab visibility pause |
| **`/sceneos batch`** | `reference/threejs-batched-mesh.md` | Single draw call rendering with `BatchedMesh` |
| **`/sceneos state`** | `reference/r3f-state-zustand.md` | Decoupling game loops from React state with Zustand |
| **`/sceneos multiview`** | `reference/r3f-multi-view-portals.md` | Rendering multiple views on a single canvas |
| **`/sceneos materials`** | `reference/threejs-materials-shaders.md` | Physical materials (glass, clearcoat) and shader modifications |
| **`/sceneos loaders`** | `reference/threejs-loaders-assets.md` | Loading GLTF, Draco, KTX2, and progress tracking |
| **`/sceneos preload`** | `reference/r3f-prerender-loading-pipeline.md` | Shader pre-compilation and loading screens |
| **`/sceneos debug`** | `reference/r3f-debug-gizmos-stats.md` | Visual gizmos, transform controls, and FPS stats |
| **`/sceneos leva`** | `reference/r3f-ui-controls-leva.md` | GUI parameter tuning with Leva |
| **`/sceneos audio`** | `reference/r3f-audio-reactive.md` | Web Audio API visualizers and shader uniforms |
| **`/sceneos webxr`** | `reference/r3f-webxr-spatial.md` | VR and AR setups with `@react-three/xr` |
| **`/sceneos audit`** | `Bash(npx sceneos audit [path])` | Scanner for 3D performance anti-patterns |
| **`/sceneos setup`** | `reference/vite-r3f-project-setup.md` | Vite, React, TypeScript, and GLSL starter template |

---

## Asset Tools

Execute via Claude Code Bash tool:

```bash
# Compress GLB models
node .claude/skills/sceneos/scripts/optimize-model.js model.glb model-compressed.glb

# Generate React component from GLB
node .claude/skills/sceneos/scripts/generate-gltf-component.js model.glb src/components/Model.tsx

# Setup Draco WASM decoders
node .claude/skills/sceneos/scripts/setup-draco-decoders.js

# Check estimated GPU VRAM usage
node .claude/skills/sceneos/scripts/vram-calculator.js
```
