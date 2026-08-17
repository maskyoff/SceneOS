import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a14);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 3, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambient);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 10, 5);
scene.add(dirLight);

// 2. Interactive Objects Group
const interactableGroup = new THREE.Group();
scene.add(interactableGroup);

const geo = new THREE.IcosahedronGeometry(0.8, 0);
for (let i = 0; i < 5; i++) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, roughness: 0.2, metalness: 0.8 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set((i - 2) * 2.2, 0, 0);
  interactableGroup.add(mesh);
}

// 3. Normalized Device Coordinates (NDC) & Raycasting
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(-1000, -1000);
let hoveredMesh: THREE.Mesh | null = null;

window.addEventListener('pointermove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('click', () => {
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(interactableGroup.children, false);

  if (intersects.length > 0) {
    const hitMesh = intersects[0].object as THREE.Mesh;
    (hitMesh.material as THREE.MeshStandardMaterial).color.set('#ff0077');
    console.log('Clicked mesh:', hitMesh.uuid, 'at point:', intersects[0].point);
  }
});

// 4. Render Loop with Hover Highlight
function animate() {
  requestAnimationFrame(animate);

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(interactableGroup.children, false);

  if (intersects.length > 0) {
    const topHit = intersects[0].object as THREE.Mesh;
    if (hoveredMesh !== topHit) {
      if (hoveredMesh) (hoveredMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
      hoveredMesh = topHit;
      (hoveredMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x003366);
      document.body.style.cursor = 'pointer';
    }
  } else {
    if (hoveredMesh) {
      (hoveredMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
      hoveredMesh = null;
      document.body.style.cursor = 'auto';
    }
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
