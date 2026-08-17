#!/usr/bin/env node
/**
 * Setup Google Draco WASM Decoders for Offline / Self-Hosted Three.js Apps
 * Copies Draco WASM files into the project's public/draco folder
 *
 * Usage:
 *   node setup-draco-decoders.js [targetDir]
 */

import fs from 'fs';
import path from 'path';
import https from 'https';

const targetDir = process.argv[2] || path.join(process.cwd(), 'public', 'draco');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

const baseUrl = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';
const files = [
  'draco_decoder.js',
  'draco_decoder.wasm',
  'draco_wasm_wrapper.js'
];

console.log(`📦 Downloading Draco decoders to ${targetDir}...`);

files.forEach((file) => {
  const filePath = path.join(targetDir, file);
  const fileStream = fs.createWriteStream(filePath);

  https.get(baseUrl + file, (response) => {
    response.pipe(fileStream);
    fileStream.on('finish', () => {
      fileStream.close();
      console.log(`  ✓ Downloaded ${file}`);
    });
  }).on('error', (err) => {
    console.error(`  ✗ Error downloading ${file}:`, err.message);
  });
});
