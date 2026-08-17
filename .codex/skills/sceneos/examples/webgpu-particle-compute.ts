import * as THREE from 'three/webgpu';
import { instancedArray, Fn, instanceIndex, vec3, uniform, oscSine, time } from 'three/tsl';

export async function initWebGPUParticles(container: HTMLElement) {
  // 1. Renderer Initialization
  const renderer = new THREE.WebGPURenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  await renderer.init();
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 5, 12);

  const count = 30000;

  // 2. Storage Buffers on GPU
  const positionBuffer = instancedArray(count, 'vec3');

  // 3. Compute Shader
  const computeShader = Fn(() => {
    const pos = positionBuffer.element(instanceIndex);
    pos.y.addAssign(0.01);
  })().compute(count);

  // 4. Visual Instanced Mesh
  const geo = new THREE.SphereGeometry(0.05, 8, 8);
  const mat = new THREE.MeshBasicNodeMaterial();
  mat.positionNode = positionBuffer.element(instanceIndex);
  mat.colorNode = vec3(0.2, 0.8, 1.0);

  const instancedMesh = new THREE.InstancedMesh(geo, mat, count);
  scene.add(instancedMesh);

  // 5. Render Loop
  function animate() {
    requestAnimationFrame(animate);
    renderer.compute(computeShader);
    renderer.render(scene, camera);
  }
  animate();
}
