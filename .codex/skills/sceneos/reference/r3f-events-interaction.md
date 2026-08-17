# R3F Declarative Events & Pointer Interactions

## 1. Event Handlers Reference

```tsx
import { useState } from 'react';
import { ThreeEvent } from '@react-three/fiber';

function InteractiveBox() {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation(); // Stop ray from piercing through behind objects
    setClicked(!clicked);
    console.log('World 3D point:', e.point);
    console.log('Face normal:', e.face?.normal);
  };

  return (
    <mesh
      scale={clicked ? 1.4 : 1}
      onClick={handleClick}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={hovered ? 'hotpink' : 'royalblue'} />
    </mesh>
  );
}
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Click Fires Multiple Times** | Ray piercing behind meshes | Always call `e.stopPropagation()` inside event handler |
| **Pointer Hover Sticky / Glitched** | Cursor left canvas without out event | Add `onPointerMissed` to reset active hover state |
| **Clicks Triggered on Mobile Drag** | Touch move registered as click | Use `onPointerDown`/`Up` with distance threshold check |

## 3. Connected Deep-Dive References
* Events & Pointer Interactions: [02_react_three_fiber/03_events_and_pointer_interactions.md](../../02_react_three_fiber/03_events_and_pointer_interactions.md)
* Fundamentals: [02_react_three_fiber/01_introduction_and_canvas.md](../../02_react_three_fiber/01_introduction_and_canvas.md)
