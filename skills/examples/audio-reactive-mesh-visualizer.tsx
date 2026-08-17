import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Bloom, EffectComposer } from '@react-three/drei';
import { easing } from 'maath';
import * as THREE from 'three';

function AudioOrb() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [isPlaying, setIsPlaying] = useState(false);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  const startAudio = () => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;

    // Use Web Audio Oscillator as demo music synth
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    gain.gain.value = 0.1;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, audioCtx.currentTime); // 110Hz Bass
    osc.connect(gain);
    gain.connect(analyser);
    analyser.connect(audioCtx.destination);
    osc.start();

    analyserRef.current = analyser;
    dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    setIsPlaying(true);
  };

  useFrame((state, delta) => {
    if (analyserRef.current && dataArrayRef.current && meshRef.current) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      const bass = dataArrayRef.current[1] / 255; // Sub-bass bin

      // Smooth pulsing scale
      const targetScale = 1.0 + bass * 0.8;
      easing.damp3(meshRef.current.scale, [targetScale, targetScale, targetScale], 0.1, delta);

      // Rotate with energy
      meshRef.current.rotation.y += delta * (1.0 + bass * 3.0);
    }
  });

  return (
    <>
      {!isPlaying && (
        <mesh onClick={startAudio} position={[0, 0, 0]}>
          <boxGeometry args={[1, 0.4, 0.1]} />
          <meshBasicMaterial color="lime" />
        </mesh>
      )}

      {isPlaying && (
        <mesh ref={meshRef} position={[0, 0, 0]}>
          <torusKnotGeometry args={[1, 0.35, 128, 32]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive="#38bdf8"
            emissiveIntensity={2.0}
            roughness={0.1}
            wireframe={true}
          />
        </mesh>
      )}
    </>
  );
}

export default function AudioVisualizerApp() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#020617' }}>
      <Canvas dpr={[1, 2]}camera={{ position: [0, 0, 4], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} intensity={2.0} />
        <AudioOrb />
        <OrbitControls makeDefault />
      </Canvas>
    </div>
  );
}
