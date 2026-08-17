# WebXR, VR & AR Spatial Experiences

`@react-three/xr` connects React Three Fiber with the WebXR Device API for VR headsets (Meta Quest, Apple Vision Pro, HTC Vive) and mobile AR.

## 1. Quick Setup & Canonical Boilerplate

```tsx
import { Canvas } from '@react-three/fiber';
import { VRButton, ARButton, XR, Controllers, Hands } from '@react-three/xr';

export default function WebXRApp() {
  return (
    <>
      <VRButton />
      {/* <ARButton sessionInit={{ requiredFeatures: ['hit-test'] }} /> */}
      <Canvas>
        <XR>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 5]} castShadow />
          <Controllers />
          <Hands />
          <mesh position={[0, 1.2, -1.5]}>
            <boxGeometry args={[0.4, 0.4, 0.4]} />
            <meshStandardMaterial color="hotpink" />
          </mesh>
        </XR>
      </Canvas>
    </>
  );
}
```

## 2. Interactive VR Objects with `<Interactive>` & `RayGrab`

```tsx
import { useState } from 'react';
import { Interactive, RayGrab } from '@react-three/xr';

function VRInteractable() {
  const [color, setColor] = useState('cyan');
  return (
    <RayGrab>
      <Interactive onSelect={() => setColor(color === 'cyan' ? 'orange' : 'cyan')}>
        <mesh position={[0, 1.2, -1]}>
          <dodecahedronGeometry args={[0.2]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </Interactive>
    </RayGrab>
  );
}
```

## 3. Floor Teleportation & AR Hit Testing

* **Teleportation**: Read clicked floor coordinate and call `player.position.set(e.point.x, 0, e.point.z)`.
* **AR Hit-Testing**: Detect physical surfaces with `useHitTest((hitMatrix) => { ... })`.

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **VR Button Disabled / Unsupported** | Insecure context (HTTP) | WebXR requires HTTPS or `localhost` |
| **Controllers Not Appearing** | Default models loading failed | Add fallback visual meshes inside `<Controllers />` |
| **Model Rendered Behind Player** | Default camera origin at `[0,0,0]` | Position 3D objects at negative Z: `position={[0, 1.2, -2]}` |
| **AR Camera Background Black** | Renderer alpha disabled | Set `gl={{ alpha: true }}` on `<Canvas>` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/vr-spatial-gallery.tsx](./examples/vr-spatial-gallery.tsx)
* WebXR Setup: [06_xr_and_spatial/01_react_three_xr_setup.md](../../06_xr_and_spatial/01_react_three_xr_setup.md)
* Controllers & Hands: [06_xr_and_spatial/02_controllers_hands_and_teleportation.md](../../06_xr_and_spatial/02_controllers_hands_and_teleportation.md)
* AR Hit-Testing: [06_xr_and_spatial/03_ar_hit_testing_and_spatial_ui.md](../../06_xr_and_spatial/03_ar_hit_testing_and_spatial_ui.md)
