# Drei Staging, Environments & Shadows

## 1. Zero-Config Studio Staging (`<Stage>`)

Auto-centers models, adjusts camera framing distance, and adds key/fill lights and soft contact shadows:

```tsx
import { Stage, Environment, ContactShadows, Float, Center } from '@react-three/drei';

function Showcase({ children }: { children: React.ReactNode }) {
  return (
    <Stage
      adjustCamera={1.5}
      intensity={0.5}
      environment="city"
      preset="rembrandt"
      shadows={{ type: 'contact', opacity: 0.7, blur: 2 }}
    >
      {children}
    </Stage>
  );
}
```

## 2. Realistic Image-Based Lighting (`<Environment>`)

```tsx
// Built-in Presets: 'city', 'sunset', 'studio', 'apartment', 'forest', 'night', 'park'
<Environment preset="city" background={false} environmentIntensity={1.2} />
```

## 3. Real-Time Soft Shadows (`<ContactShadows>`)

```tsx
<ContactShadows
  position={[0, -0.01, 0]}
  opacity={0.6}
  scale={10}
  blur={2.5}
  far={4}
  frames={1} // Set to 1 for static objects (enormous GPU performance boost!)
/>
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **`Environment` Download Lag** | Fetching HDRI from CDN each time | Download HDR to `public/hdr/` and use `files="/hdr/my.hdr"` |
| **`Stage` Camera Overriding App Cam** | `adjustCamera` forcing camera position | Set `adjustCamera={false}` if using custom camera controls |
| **ContactShadows Clipped by Floor** | Position exactly at floor Y coordinate | Offset slightly above floor: `position={[0, -0.01, 0]}` |

## 5. Connected Deep-Dive References
* Staging & Environments: [03_drei_helpers/02_staging_and_environments.md](../../03_drei_helpers/02_staging_and_environments.md)
* Special Materials: [03_drei_helpers/05_special_materials_and_shaders.md](../../03_drei_helpers/05_special_materials_and_shaders.md)
