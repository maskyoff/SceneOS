# Web Audio API & Audio-Reactive 3D in R3F

Connecting live audio (microphone or MP3) to 3D geometry deformations, lighting pulses, and shader uniforms.

## 1. Web Audio Analyser Setup

```typescript
export class AudioController {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array = new Uint8Array(0);

  public init(audioElement: HTMLAudioElement) {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256; // 128 frequency bins

    const source = this.ctx.createMediaElementSource(audioElement);
    source.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
  }

  public resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getFrequencyData() {
    if (!this.analyser) return { bass: 0, mid: 0, treble: 0, raw: this.dataArray };
    this.analyser.getByteFrequencyData(this.dataArray);

    // Extract frequency bands (normalized 0.0 to 1.0):
    const bass = this.dataArray.slice(0, 10).reduce((a, b) => a + b, 0) / 10 / 255;
    const mid = this.dataArray.slice(10, 50).reduce((a, b) => a + b, 0) / 40 / 255;
    const treble = this.dataArray.slice(50, 120).reduce((a, b) => a + b, 0) / 70 / 255;

    return { bass, mid, treble, raw: this.dataArray };
  }
}
```

## 2. Audio-Reactive Mesh in `useFrame`

```tsx
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';

export function AudioReactiveSphere({ audio }: { audio: AudioController }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);

  useFrame((_, delta) => {
    const { bass, mid } = audio.getFrequencyData();

    // 1. Bass Pulse Scaling (Smoothed with maath damp)
    const targetScale = 1.0 + bass * 1.5;
    easing.damp(meshRef.current.scale, 'x', targetScale, 0.1, delta);
    easing.damp(meshRef.current.scale, 'y', targetScale, 0.1, delta);
    easing.damp(meshRef.current.scale, 'z', targetScale, 0.1, delta);

    // 2. Mid-range Light Pulse
    if (lightRef.current) {
      lightRef.current.intensity = 1.0 + mid * 5.0;
    }
  });

  return (
    <>
      <pointLight ref={lightRef} position={[0, 0, 0]} color="#38bdf8" />
      <mesh ref={meshRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} emissive="#0284c7" emissiveIntensity={0.5} />
      </mesh>
    </>
  );
}
```

## 3. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **AudioContext Suspended / No Sound** | Browser Autoplay Policy blocked audio | Call `audioContext.resume()` on user click/interaction |
| **Visualizer Jumpy / Flashing** | Using raw FFT values without smoothing | Smooth with `easing.damp(target, 'val', current, 0.1, delta)` |
| **CORS Error on Audio Element** | Cross-origin audio file | Add `crossOrigin="anonymous"` to `<audio>` element |

## 4. Ready-Made Blueprints & References
* Working Blueprint: [examples/audio-reactive-mesh-visualizer.tsx](./examples/audio-reactive-mesh-visualizer.tsx)
* Math & Smoothing: [08_math_and_animation_maath/01_maath_damping_and_easing.md](../../08_math_and_animation_maath/01_maath_damping_and_easing.md)
