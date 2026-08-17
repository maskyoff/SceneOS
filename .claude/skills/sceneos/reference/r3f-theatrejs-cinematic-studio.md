# Theatre.js: In-Browser Visual 3D Animation Studio

`Theatre.js` turns your browser into a visual animation studio ("After Effects for 3D Web"), letting you visually keyframe camera paths, lighting changes, colors, and mesh transforms on a visual timeline.

---

## 1. Quick Setup & Canonical Boilerplate

```bash
npm install @theatre/core @theatre/studio @theatre/r3f
```

```tsx
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { getProject } from '@theatre/core';
import studio from '@theatre/studio';
import { SheetProvider, editable as e, PerspectiveCamera } from '@theatre/r3f';

// 1. Initialize Visual Studio GUI in Development only
if (process.env.NODE_ENV === 'development') {
  studio.initialize();
}

// 2. Create Project & Animation Sheet
const project = getProject('CinematicShowcase');
const sheet = project.sheet('MainSequence');

export default function TheatreApp() {
  return (
    <div style={{ width: '100vw', height: '100dvh', background: '#080810' }}>
      <Canvas>
        <SheetProvider sheet={sheet}>
          {/* Editable Theatre.js Camera with visual keyframing */}
          <PerspectiveCamera
            theatreKey="MainCamera"
            makeDefault
            position={[0, 3, 8]}
            fov={45}
          />

          <ambientLight intensity={0.5} />
          
          {/* Editable Directional Light (animatable intensity and position) */}
          <e.directionalLight
            theatreKey="KeyLight"
            position={[5, 10, 5]}
            intensity={1.5}
            castShadow
          />

          {/* Editable 3D Mesh (animatable position, rotation, scale) */}
          <Suspense fallback={null}>
            <e.mesh theatreKey="HeroObject" position={[0, 1, 0]} castShadow>
              <torusKnotGeometry args={[1, 0.3, 128, 32]} />
              <meshStandardMaterial color="#00f0ff" roughness={0.2} metalness={0.8} />
            </e.mesh>
          </Suspense>
        </SheetProvider>
      </Canvas>
    </div>
  );
}
```

---

## 2. Triggering Sequence Playback in Code

```typescript
// Play sequence from start to finish
sheet.sequence.play({ iterationCount: 1, range: [0, 5] });

// Loop sequence continuously
sheet.sequence.play({ iterationCount: Infinity });

// Pause sequence at specific second
sheet.sequence.pause();
sheet.sequence.position = 2.5; // Jump to 2.5s mark

// Bind sequence position to scroll progress (0 to 1)
function onScroll(progress: number) {
  const duration = sheet.sequence.length;
  sheet.sequence.position = progress * duration;
}
```

---

## 3. Production Workflow: Exporting Keyframes to JSON

1. **In Development**: Use the visual studio timeline UI in the browser to record keyframes, move the camera, and adjust easing curves.
2. **Export State**: Click the **Project** button in the Theatre.js studio UI and click **Export State**. This downloads `state.json`.
3. **Load in Production**:
   ```typescript
   import projectState from './state.json';

   // Initialize project with pre-baked keyframe animation
   const project = getProject('CinematicShowcase', { state: projectState });
   const sheet = project.sheet('MainSequence');

   // Play automatically once assets load
   project.ready.then(() => {
     sheet.sequence.play({ iterationCount: Infinity });
   });
   ```

---

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Studio UI not appearing** | Missing `studio.initialize()` | Call `studio.initialize()` before mounting `<Canvas>` |
| **Studio showing in production** | Unconditional studio import | Wrap in `if (process.env.NODE_ENV === 'development')` |
| **Camera not updating** | Using standard `<perspectiveCamera>` instead of Theatre's | Import `PerspectiveCamera` from `@theatre/r3f` |
| **Object props not editable in UI** | Missing `theatreKey` prop | Add unique `theatreKey="UniqueName"` to `<e.mesh>` |

---

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/theatre-cinematic-studio.tsx](./examples/theatre-cinematic-studio.tsx)
* Camera Rigs: [skills/threejs-cinematic-camera-rigs/SKILL.md](../threejs-cinematic-camera-rigs/SKILL.md)
* Leva Controls: [skills/r3f-ui-controls-leva/SKILL.md](../r3f-ui-controls-leva/SKILL.md)
