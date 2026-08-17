---
name: sceneos
description: "Use when the user wants to build, design, animate, light, compose, optimize, audit, or debug any 3D web experience, Three.js scene, React Three Fiber (R3F) application, WebGPU canvas, or GLTF asset. Covers 3D heroes, product showcases, physics, shaders, post-processing, audio visualizers, camera rigs, character animation, mobile performance, and WebXR. Not for backend-only or non-3D tasks."
argument-hint: "[command] [target]"
user-invocable: true
allowed-tools:
  - Bash(npx sceneos *)
  - Bash(node .agents/skills/sceneos/scripts/*)
license: Apache 2.0
---

# SceneOS — 3D Web & React Three Fiber Engine (Windsurf & Agent Edition)

SceneOS equips autonomous coding agents (Windsurf Cascade, Roo Code, Cline, OpenHands) with 3D graphics architecture standards, reference playbooks, and blueprints for Three.js (r160+), React Three Fiber (v8/v9), @react-three/drei, WebGPU (TSL), and @react-three/rapier.

---

## Agent Step-by-Step Directives

1. **Step 1: Reference Lookup**: Load the relevant topic guide from `.agents/skills/sceneos/reference/` before generating code.
2. **Step 2: Blueprint Inspection**: Pull production code patterns directly from `.agents/skills/sceneos/examples/`.
3. **Step 3: Guardrail Compliance**: Strictly verify the 5 Core Rules below.

---

## Core Rules

1. **Never call setState in useFrame**:
   Mutate Three.js object properties directly via refs to avoid 60/120 FPS React re-renders:
   ```tsx
   useFrame((_, delta) => {
     meshRef.current.rotation.y += delta * 0.5;
   });
   ```

2. **Always clamp Canvas DPR**:
   Set `dpr={[1, 2]}` on `<Canvas>` to protect mobile performance:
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

## Agent Reference Directory

| Feature | Reference Guide | Purpose |
| :--- | :--- | :--- |
| **Scene Composition & GLTF** | `.agents/skills/sceneos/reference/r3f-gltf-scene-composition.md` | Multi-model assembly, auto-scaling, and bone sockets |
| **Studio Staging & Lights** | `.agents/skills/sceneos/reference/drei-staging-environment.md` | `<Stage>`, `<Environment>`, `<ContactShadows>` |
| **HDR Lighting & AgX** | `.agents/skills/sceneos/reference/threejs-lighting-hdr-pipeline.md` | Photometric 3-point lighting and PMREM HDR |
| **Directional Shadows** | `.agents/skills/sceneos/reference/threejs-lighting-shadows.md` | Shadow frustum tuning and PCFSoft shadows |
| **Rapier 3D Physics** | `.agents/skills/sceneos/reference/r3f-physics-rapier.md` | WASM physics, colliders, and character controllers |
| **Post-Processing FX** | `.agents/skills/sceneos/reference/r3f-postprocessing.md` | Bloom, Depth of Field, SSAO, and Vignette |
| **Custom Shaders** | `.agents/skills/sceneos/reference/r3f-shaders-extend.md` | Custom GLSL shaders with `extend()` and uniforms |
| **WebGPU & TSL Nodes** | `.agents/skills/sceneos/reference/threejs-webgpu-tsl.md` | WebGPURenderer, TSL materials, compute shaders |
| **Pro Shader FX** | `.agents/skills/sceneos/reference/threejs-pro-shaders-fx.md` | Fresnel rim glow, noise dissolve, toon shading |
| **Mobile & Bounds** | `.agents/skills/sceneos/reference/r3f-responsive-viewports-bounds.md` | Responsive portrait FOV and Drei `<Bounds>` |
| **Skeletal Animation** | `.agents/skills/sceneos/reference/threejs-animation.md` | AnimationMixer, cross-fades, bone blend shapes |
| **Timeline Studio** | `.agents/skills/sceneos/reference/r3f-theatrejs-cinematic-studio.md` | Theatre.js visual timeline and keyframing |
| **Camera Rigs** | `.agents/skills/sceneos/reference/threejs-cinematic-camera-rigs.md` | Spline camera tours and follow rigs |
| **Maath Damping** | `.agents/skills/sceneos/reference/r3f-math-animation-maath.md` | Smooth animation damping with `maath` |
| **Mobile Optimization** | `.agents/skills/sceneos/reference/r3f-mobile-optimization.md` | Scratch vectors and tab visibility pausing |
| **Geometry Batching** | `.agents/skills/sceneos/reference/threejs-batched-mesh.md` | Single draw call batching with `BatchedMesh` |
| **Zustand State** | `.agents/skills/sceneos/reference/r3f-state-zustand.md` | Decoupled 60/120 FPS game state with Zustand |
| **Multi-View Portals** | `.agents/skills/sceneos/reference/r3f-multi-view-portals.md` | Multi-view HTML card grid on single canvas |
| **PBR Materials** | `.agents/skills/sceneos/reference/threejs-materials-shaders.md` | Physical materials (glass, clearcoat) and shaders |
| **Asset Loaders** | `.agents/skills/sceneos/reference/threejs-loaders-assets.md` | GLTF, Draco, KTX2, and progress management |
| **Pre-rendering** | `.agents/skills/sceneos/reference/r3f-prerender-loading-pipeline.md` | `<Preload all />` and loading progress screens |
| **Debug Gizmos** | `.agents/skills/sceneos/reference/r3f-debug-gizmos-stats.md` | TransformControls, PivotControls, StatsGl |
| **Leva Controls** | `.agents/skills/sceneos/reference/r3f-ui-controls-leva.md` | GUI parameter sliders and color pickers |
| **Audio Visualizer** | `.agents/skills/sceneos/reference/r3f-audio-reactive.md` | Web Audio API analysis and shader uniforms |
| **WebXR Spatial** | `.agents/skills/sceneos/reference/r3f-webxr-spatial.md` | VR and AR setups with `@react-three/xr` |
| **Project Setup** | `.agents/skills/sceneos/reference/vite-r3f-project-setup.md` | Vite, React, TypeScript, and GLSL setup |

---

## Agent Asset Commands

```bash
# Scan for 3D anti-patterns
npx sceneos audit src/

# Compress GLB models
node .agents/skills/sceneos/scripts/optimize-model.js model.glb model-compressed.glb

# Generate React component from GLB
node .agents/skills/sceneos/scripts/generate-gltf-component.js model.glb src/components/Model.tsx
```
