import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene, Camera, Renderer with PCFSoft Shadows
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a14);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 6, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Clean soft shadow edges
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 2. Directional Light & Shadow Frustum Tuning
const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(6, 10, 6);
dirLight.castShadow = true;

// Crisp shadow map resolution
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;

// Tight frustum bounds prevent blurry pixelated shadows
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 25;
dirLight.shadow.camera.left = -6;
dirLight.shadow.camera.right = 6;
dirLight.shadow.camera.top = 6;
dirLight.shadow.camera.bottom = -6;

// Normal bias eliminates shadow acne on curved geometry
dirLight.shadow.bias = -0.0001;
dirLight.shadow.normalBias = 0.02;

scene.add(dirLight);

// Optional helper to visualize shadow camera frustum box
const helper = new THREE.CameraHelper(dirLight.shadow.camera);
scene.add(helper);

// 3. Shadow Caster & Receiver Objects
const torusGeo = new THREE.TorusKnotGeometry(1, 0.35, 128, 32);
const torusMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, roughness: 0.2, metalness: 0.8 });
const torus = new THREE.Mesh(torusGeo, torusMat);
torus.position.set(0, 2, 0);
torus.castShadow = true;
torus.receiveShadow = true;
scene.add(torus);

// Floor Plane Receiver
const floorGeo = new THREE.PlaneGeometry(20, 20);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x111122, roughness: 0.8 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0;
floor.receiveShadow = true;
scene.add(floor);

// 4. Render Loop
function animate() {
  requestAnimationFrame(animate);
  torus.rotation.y += 0.005;
  controls.update();
  renderer.render(scene, camera);
}
animate();
