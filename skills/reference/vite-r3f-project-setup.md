# Vite + React Three Fiber + TypeScript Project Setup & Build

This skill provides the complete blueprint for scaffolding, configuring, and building production-ready 3D Web applications with **Vite 5+**, **React 18/19**, **TypeScript**, and the **Three.js / R3F ecosystem**.

---

## 1. Quick Project Initialization (1-Minute Setup)

```bash
# 1. Initialize Vite React + TypeScript project non-interactively
npm create vite@latest my-3d-app -- --template react-ts

# 2. Enter project directory
cd my-3d-app

# 3. Install core 3D stack
npm install three @types/three @react-three/fiber @react-three/drei

# 4. Install physics, postprocessing, GUI & state
npm install @react-three/rapier @react-three/postprocessing postprocessing leva maath zustand three-stdlib

# 5. Install GLSL shader plugin & dev tools
npm install -D vite-plugin-glsl

# 6. Start local development server
npm run dev
```

---

## 2. Production `vite.config.ts` (Assets, GLSL & Chunk Splitting)

A standard Vite configuration will throw warnings on large Three.js bundles and fail to import raw `.glsl` or `.hdr` files. Use this optimized configuration:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  plugins: [
    react(),
    glsl({
      include: [
        '**/*.glsl', '**/*.wgsl',
        '**/*.vert', '**/*.frag',
        '**/*.vs', '**/*.fs'
      ],
      compress: true // Minify shader strings in production build
    })
  ],
  // Treat 3D binary files, environments, and audio as static assets
  assetsInclude: [
    '**/*.glb', '**/*.gltf',
    '**/*.hdr', '**/*.exr',
    '**/*.wasm',
    '**/*.mp3', '**/*.ogg'
  ],
  server: {
    port: 3000,
    open: true,
    host: true // Enable LAN testing on physical mobile phones
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 1200, // Three.js vendor bundle is large
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate heavy 3D vendors into cached chunks
          'three-core': ['three', 'three-stdlib'],
          'r3f-ecosystem': ['@react-three/fiber', '@react-three/drei'],
          'physics-vendor': ['@react-three/rapier']
        }
      }
    }
  }
});
```

---

## 3. TypeScript Ambient Declarations (`src/vite-env.d.ts`)

Enable TypeScript to recognize imports for 3D models, HDR images, and GLSL shaders without red squiggly errors:

```typescript
/// <reference types="vite/client" />

// Shaders
declare module '*.glsl' {
  const content: string;
  export default content;
}
declare module '*.vert' {
  const content: string;
  export default content;
}
declare module '*.frag' {
  const content: string;
  export default content;
}

// 3D & Environments
declare module '*.glb' {
  const src: string;
  export default src;
}
declare module '*.gltf' {
  const src: string;
  export default src;
}
declare module '*.hdr' {
  const src: string;
  export default src;
}
```

---

## 4. Fullscreen Canvas CSS Setup (`src/index.css`)

Ensure the canvas covers 100% of the screen without scrollbars, elastic bounce, or mobile address bar jitter:

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html,
body,
#root {
  width: 100%;
  height: 100dvh; /* Dynamic viewport height for mobile safety */
  overflow: hidden;
  background-color: #07070e;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Prevent default touch gestures (pull to refresh) over 3D canvas */
canvas {
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
```

---

## 5. Recommended Project Folder Structure

```text
my-3d-app/
├── public/
│   ├── draco/               # Offline Draco WASM decoders
│   ├── models/              # Compressed .glb files
│   └── textures/            # HDR environments & WebP textures
├── src/
│   ├── components/
│   │   ├── 3d/              # R3F Canvas components (Hero, Lighting, Particles)
│   │   └── ui/              # HTML/DOM overlays (Loader, HUD, Leva)
│   ├── shaders/             # Custom .glsl / .vert / .frag files
│   ├── store/               # Zustand state stores (gameState.ts)
│   ├── App.tsx              # Main App entry point with <Canvas>
│   ├── main.tsx             # React root mount
│   ├── index.css            # Zero-margin fullscreen CSS reset
│   └── vite-env.d.ts        # GLSL/GLB TypeScript declarations
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 6. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Cannot find module 'model.glb'`** | Missing ambient TypeScript declaration | Add `declare module '*.glb'` into `src/vite-env.d.ts` |
| **Build Warning: `Chunk > 500kB`** | Three.js bundled in single file | Configure `manualChunks` inside `rollupOptions` in `vite.config.ts` |
| **`vite-plugin-glsl` error on `#include`** | Shader chunks not found | Use relative path or enable `compress: true` in plugin options |
| **Blank Screen on Mobile Safari** | 3D canvas size is 0px | Add `height: 100dvh; width: 100%` on `#root` and canvas parent |

---

## 7. Ready-Made Blueprints & References
* Vite Config Blueprint: [examples/vite.config.ts](./examples/vite.config.ts)
* Package Blueprint: [examples/package.json](./examples/package.json)
* TS Declarations: [examples/vite-env.d.ts](./examples/vite-env.d.ts)
* Starter Documentation: [10_ecosystem_and_starter_templates/01_vite_r3f_typescript_starter.md](../../10_ecosystem_and_starter_templates/01_vite_r3f_typescript_starter.md)
