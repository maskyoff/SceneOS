import * as THREE from 'three';
import GUI from 'three/addons/libs/lil-gui.module.min.js';
import Stats from 'three/addons/libs/stats.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';

// 1. Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a14);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 4, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;

// 2. Lights & Objects
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(5, 10, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
scene.add(dirLight);

const geometry = new THREE.TorusKnotGeometry(1, 0.3, 128, 32);
const material = new THREE.MeshStandardMaterial({
  color: 0x00f0ff,
  roughness: 0.2,
  metalness: 0.8
});
const heroMesh = new THREE.Mesh(geometry, material);
heroMesh.castShadow = true;
scene.add(heroMesh);

// Ground Grid
const grid = new THREE.GridHelper(20, 20, 0x00f0ff, 0x222233);
grid.position.y = -1.5;
scene.add(grid);

// 3. Stats.js Monitor
const stats = new Stats();
stats.showPanel(0);
document.body.appendChild(stats.dom);

// 4. Interactive Transform Gizmo (TransformControls)
const transform = new TransformControls(camera, renderer.domElement);
transform.attach(heroMesh);
scene.add(transform);

transform.addEventListener('dragging-changed', (event) => {
  orbit.enabled = !event.value;
});

// 5. lil-gui Controls
const gui = new GUI({ title: '3D Scene Inspector' });

const params = {
  // Material
  color: '#00f0ff',
  roughness: 0.2,
  metalness: 0.8,
  wireframe: false,
  // Transform mode
  gizmoMode: 'translate',
  // Lighting
  dirLightIntensity: 2.0,
  ambientIntensity: 0.5,
  // Animation
  spin: true,
  speed: 1.0,
  reset: () => {
    heroMesh.position.set(0, 0, 0);
    heroMesh.rotation.set(0, 0, 0);
    heroMesh.scale.set(1, 1, 1);
  }
};

const matFolder = gui.addFolder('Material Settings');
matFolder.addColor(params, 'color').onChange((val: string) => material.color.set(val));
matFolder.add(params, 'roughness', 0, 1, 0.01).onChange((val: number) => { material.roughness = val; });
matFolder.add(params, 'metalness', 0, 1, 0.01).onChange((val: number) => { material.metalness = val; });
matFolder.add(params, 'wireframe').onChange((val: boolean) => { material.wireframe = val; });

const gizmoFolder = gui.addFolder('Gizmo Mode (W/E/R keys)');
gizmoFolder.add(params, 'gizmoMode', ['translate', 'rotate', 'scale']).onChange((mode: 'translate' | 'rotate' | 'scale') => {
  transform.setMode(mode);
});

const lightFolder = gui.addFolder('Lighting');
lightFolder.add(params, 'dirLightIntensity', 0, 5, 0.1).onChange((val: number) => { dirLight.intensity = val; });
lightFolder.add(params, 'ambientIntensity', 0, 2, 0.1).onChange((val: number) => { ambientLight.intensity = val; });

const animFolder = gui.addFolder('Animation');
animFolder.add(params, 'spin');
animFolder.add(params, 'speed', 0.1, 5, 0.1);
animFolder.add(params, 'reset').name('Reset Transform');

// Keyboard Hotkeys
window.addEventListener('keydown', (e) => {
  if (e.key === 'w') { transform.setMode('translate'); params.gizmoMode = 'translate'; }
  if (e.key === 'e') { transform.setMode('rotate'); params.gizmoMode = 'rotate'; }
  if (e.key === 'r') { transform.setMode('scale'); params.gizmoMode = 'scale'; }
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Render Loop
function animate() {
  stats.begin();

  if (params.spin && !transform.dragging) {
    heroMesh.rotation.y += 0.008 * params.speed;
  }

  orbit.update();
  renderer.render(scene, camera);

  stats.end();
  requestAnimationFrame(animate);
}
animate();
