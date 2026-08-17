import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a14);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(5, 8, 5);
scene.add(dirLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.4));

// 2. High-End PBR Physical Material (Glass / Clearcoat / Transmission)
const physicalMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.1,
  metalness: 0.1,
  transmission: 0.95, // Glass transparency
  ior: 1.5,           // Index of refraction
  thickness: 1.2,     // Refraction volume thickness
  clearcoat: 1.0,     // Lacquer coat
  clearcoatRoughness: 0.1,
  sheen: 0.5,
  sheenColor: new THREE.Color('#00f0ff')
});

const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), physicalMaterial);
sphere.position.set(-1.5, 0, 0);
scene.add(sphere);

// 3. Custom GLSL Shader Injection via onBeforeCompile
const customMaterial = new THREE.MeshStandardMaterial({
  color: 0x00f0ff,
  roughness: 0.2,
  metalness: 0.8
});

const customUniforms = {
  uTime: { value: 0 }
};

customMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uTime = customUniforms.uTime;

  // Inject vertex wave displacement into the standard PBR vertex shader
  shader.vertexShader = `
    uniform float uTime;
    ${shader.vertexShader}
  `;

  shader.vertexShader = shader.vertexShader.replace(
    '#include <begin_vertex>',
    `
    #include <begin_vertex>
    transformed.y += sin(transformed.x * 4.0 + uTime * 2.0) * 0.15;
    `
  );
};

const waveBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5, 32, 32, 32), customMaterial);
waveBox.position.set(1.5, 0, 0);
scene.add(waveBox);

// 4. Render Loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  customUniforms.uTime.value = elapsedTime;
  sphere.rotation.y += 0.005;
  waveBox.rotation.y += 0.008;

  controls.update();
  renderer.render(scene, camera);
}
animate();
