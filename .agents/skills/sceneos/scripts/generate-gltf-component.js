#!/usr/bin/env node
/**
 * GLTF to Typed React Three Fiber Component Generator
 * Wraps gltfjsx with TypeScript and shadow flags
 *
 * Usage:
 *   node generate-gltf-component.js public/models/robot.glb src/components/Robot.tsx
 */

import { execSync } from 'child_process';
import fs from 'fs';

const args = process.argv.slice(2);
if (args.length < 1) {
  console.log('Usage: node generate-gltf-component.js <model.glb> [outputPath.tsx]');
  process.exit(1);
}

const inputPath = args[0];
const outputPath = args[1] || inputPath.replace(/\.glb$/, '.tsx');

if (!fs.existsSync(inputPath)) {
  console.error(`Error: Model not found at ${inputPath}`);
  process.exit(1);
}

console.log(`🔨 Generating typed R3F component for ${inputPath}...`);

try {
  const cmd = `npx -y gltfjsx "${inputPath}" --types --shadows --output "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
  console.log(`✅ Component generated successfully at ${outputPath}`);
} catch (err) {
  console.error('❌ Failed to generate component:', err.message);
}
