# Zustand State Management for 3D & Games

Connecting high-frequency 3D events to React state (`useState`/Context) causes 60+ React component re-renders per second. Zustand solves this with **transient non-reactive state access** and **fine-grained selectors**.

## 1. Store Definition Boilerplate

```typescript
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

export type GamePhase = 'menu' | 'playing' | 'gameover';

interface GameState {
  phase: GamePhase;
  score: number;
  health: number;
  playerPosition: [number, number, number];

  start: () => void;
  restart: () => void;
  addScore: (points: number) => void;
  takeDamage: (amount: number) => void;
  setPlayerPosition: (pos: [number, number, number]) => void;
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set) => ({
    phase: 'menu',
    score: 0,
    health: 100,
    playerPosition: [0, 0, 0],

    start: () => set({ phase: 'playing', score: 0, health: 100 }),
    restart: () => set({ phase: 'menu', score: 0, health: 100 }),
    addScore: (points) => set((s) => ({ score: s.score + points })),
    takeDamage: (amount) =>
      set((s) => {
        const nextHealth = Math.max(0, s.health - amount);
        return { health: nextHealth, phase: nextHealth <= 0 ? 'gameover' : s.phase };
      }),
    setPlayerPosition: (pos) => set({ playerPosition: pos })
  }))
);
```

## 2. Zero-Render Reads in `useFrame` (The Pro Pattern)

Never subscribe a component to fast-changing values (like position). Read state imperatively via `getState()`:

```tsx
import { useFrame } from '@react-three/fiber';
import { useGameStore } from './gameStore';

function CameraTracker() {
  useFrame(({ camera }) => {
    // Read state imperatively inside the loop - ZERO React re-renders!
    const [px, py, pz] = useGameStore.getState().playerPosition;
    camera.position.set(px, py + 4, pz + 8);
    camera.lookAt(px, py, pz);
  });

  return null;
}
```

## 3. Audio & SFX Subscriptions (`store.subscribe`)

```tsx
import { useEffect } from 'react';
import { useGameStore } from './gameStore';

export function SoundFXManager() {
  useEffect(() => {
    const unsub = useGameStore.subscribe(
      (s) => s.score,
      (newScore, prevScore) => {
        if (newScore > prevScore) playCoinAudio();
      }
    );
    return () => unsub();
  }, []);
  return null;
}
```

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Component Re-renders 60x/sec** | Subscribed to `playerPosition` in hook | Use `useGameStore.getState().playerPosition` inside `useFrame` |
| **Store Update Doesn't Trigger UI** | Shallow equality / missing selector | Use fine-grained selector: `useGameStore((s) => s.score)` |
| **Memory Leak in Subscriptions** | Missing cleanup in `useEffect` | Always return unsubscribe callback: `return () => unsub()` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/complete-flight-simulator.tsx](./examples/complete-flight-simulator.tsx)
* Architecture & Setup: [09_state_management_zustand/01_zustand_with_r3f_architecture.md](../../09_state_management_zustand/01_zustand_with_r3f_architecture.md)
* Transient Updates: [09_state_management_zustand/02_transient_updates_in_useFrame.md](../../09_state_management_zustand/02_transient_updates_in_useFrame.md)
* Full Game Loop: [09_state_management_zustand/03_complete_game_loop_example.md](../../09_state_management_zustand/03_complete_game_loop_example.md)
