#!/usr/bin/env node
/**
 * GPU VRAM Footprint Calculator for 3D Assets
 * Calculates uncompressed texture memory and BufferGeometry VRAM requirements
 *
 * Usage:
 *   node vram-calculator.js
 */

function calculateTextureVram(width, height, channels = 4, hasMipmaps = true) {
  const baseBytes = width * height * channels;
  const totalBytes = hasMipmaps ? baseBytes * 1.333 : baseBytes;
  return totalBytes / (1024 * 1024);
}

function calculateGeometryVram(verticesCount, hasNormals = true, hasUvs = true, hasIndices = true) {
  let bytesPerVertex = 3 * 4; // Position (Float32Array x, y, z)
  if (hasNormals) bytesPerVertex += 3 * 4; // Normal (Float32Array x, y, z)
  if (hasUvs) bytesPerVertex += 2 * 4; // UV (Float32Array u, v)

  let totalBytes = verticesCount * bytesPerVertex;
  if (hasIndices) {
    totalBytes += (verticesCount * 3) * 2; // Uint16Array indices
  }
  return totalBytes / (1024 * 1024);
}

console.log('📊 GPU VRAM Footprint Reference Table:\n');
console.log('TEXTURES (RGBA 8-bit uncompressed in VRAM with Mipmaps):');
console.log(`  512 x 512   : ${calculateTextureVram(512, 512).toFixed(2)} MB`);
console.log(`  1024 x 1024 : ${calculateTextureVram(1024, 1024).toFixed(2)} MB`);
console.log(`  2048 x 2048 : ${calculateTextureVram(2048, 2048).toFixed(2)} MB`);
console.log(`  4096 x 4096 : ${calculateTextureVram(4096, 4096).toFixed(2)} MB (⚠️ Avoid on mobile!)\n`);

console.log('GEOMETRIES (Positions + Normals + UVs + Indices):');
console.log(`  10,000 vertices   : ${calculateGeometryVram(10000).toFixed(2)} MB`);
console.log(`  100,000 vertices  : ${calculateGeometryVram(100000).toFixed(2)} MB`);
console.log(`  1,000,000 vertices: ${calculateGeometryVram(1000000).toFixed(2)} MB\n`);

console.log('💡 HARDWARE TARGET BUDGETS:');
console.log('  • Mobile (iOS / Android) : Total VRAM < 150 MB | Draw Calls < 80');
console.log('  • Mid-range Desktop     : Total VRAM < 500 MB | Draw Calls < 250');
console.log('  • High-end / WebGPU     : Total VRAM < 1.5 GB | Draw Calls < 1,000');
