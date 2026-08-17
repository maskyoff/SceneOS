#!/usr/bin/env node
/**
 * 3D Model Optimization Utility for WebGL & WebGPU
 * Uses @gltf-transform/cli to compress geometries (Draco) and textures (KTX2/WebP)
 *
 * Usage:
 *   node optimize-model.js input.glb output.glb
 */

import { execSync } from 'child_process';
import fs from 'fs';

const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Usage: node optimize-model.js <input.glb> <output.glb>');
  process.exit(1);
}

const [inputPath, outputPath] = args;

if (!fs.existsSync(inputPath)) {
  console.error(`Error: File not found at ${inputPath}`);
  process.exit(1);
}

console.log(`🚀 Optimizing 3D model: ${inputPath} -> ${outputPath}`);

try {
  const cmd = `npx -y @gltf-transform/cli optimize "${inputPath}" "${outputPath}" --compress draco --texture-compress webp`;
  console.log(`Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });

  const inSize = (fs.statSync(inputPath).size / 1024 / 1024).toFixed(2);
  const outSize = (fs.statSync(outputPath).size / 1024 / 1024).toFixed(2);
  console.log(`✅ Success! Compressed from ${inSize}MB to ${outSize}MB`);
} catch (err) {
  console.error('❌ Optimization failed:', err.message);
}
