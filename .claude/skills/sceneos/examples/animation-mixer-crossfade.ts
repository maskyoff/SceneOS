import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene, Camera, Renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a14);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
scene.add(dirLight);

// 2. Animation Controller
let mixer: THREE.AnimationMixer | null = null;
const actions: Record<string, THREE.AnimationAction> = {};
let currentAction: THREE.AnimationAction | null = null;

export function crossFadeTo(newActionName: string, duration: number = 0.5) {
  const nextAction = actions[newActionName];
  if (!nextAction || nextAction === currentAction) return;

  if (currentAction) {
    currentAction.fadeOut(duration);
  }

  nextAction.reset().fadeIn(duration).play();
  currentAction = nextAction;
}

// 3. Load GLTF Animated Character
const loader = new GLTFLoader();
loader.load('/models/character.glb', (gltf) => {
  const model = gltf.scene;
  model.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.frustumCulled = false; // Prevents skinned mesh shadow culling bugs
    }
  });
  scene.add(model);

  // Setup AnimationMixer
  mixer = new THREE.AnimationMixer(model);
  gltf.animations.forEach((clip) => {
    actions[clip.name] = mixer!.clipAction(clip);
  });

  // Play default animation (e.g. 'Idle')
  if (gltf.animations.length > 0) {
    const defaultClip = gltf.animations[0].name;
    crossFadeTo(defaultClip, 0.2);
  }
});

// 4. Render Loop with Clock Delta
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (mixer) {
    mixer.update(delta);
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
