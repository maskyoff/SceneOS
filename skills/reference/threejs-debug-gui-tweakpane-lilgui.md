# Vanilla Three.js Debug GUIs: `lil-gui`, `Tweakpane` & `Stats.js`

This skill covers setting up live in-browser debug control panels, parameter tuning, performance monitors, and interactive transform gizmos in vanilla Three.js.

---

## 1. Quick Setup: `lil-gui` & `Stats.js`

`lil-gui` is the official modern GUI library bundled with Three.js (replacing legacy `dat.gui`):

```javascript
import * as THREE from 'three';
import GUI from 'three/addons/libs/lil-gui.module.min.js';
import Stats from 'three/addons/libs/stats.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Performance Monitor (Stats.js)
const stats = new Stats();
stats.showPanel(0); // 0: FPS, 1: Frame Time (ms), 2: Memory (MB)
document.body.appendChild(stats.dom);

// 2. Setup GUI Panel
const gui = new GUI({ title: 'Scene Debugger' });

const debugParams = {
  meshColor: '#00f0ff',
  roughness: 0.2,
  metalness: 0.8,
  wireframe: false,
  lightIntensity: 1.5,
  spinSpeed: 1.0,
  reset: () => {
    cube.rotation.set(0, 0, 0);
  }
};

// Material Folder
const matFolder = gui.addFolder('PBR Material');
matFolder.addColor(debugParams, 'meshColor').onChange((color) => {
  material.color.set(color);
});
matFolder.add(debugParams, 'roughness', 0, 1, 0.01).onChange((val) => {
  material.roughness = val;
});
matFolder.add(debugParams, 'metalness', 0, 1, 0.01).onChange((val) => {
  material.metalness = val;
});
matFolder.add(debugParams, 'wireframe').onChange((val) => {
  material.wireframe = val;
});

// Lighting Folder
const lightFolder = gui.addFolder('Lighting');
lightFolder.add(debugParams, 'lightIntensity', 0, 5, 0.1).onChange((val) => {
  dirLight.intensity = val;
});

// Actions
gui.add(debugParams, 'reset').name('Reset Rotation');

// 3. Render Loop with Stats tracking
function animate() {
  stats.begin();

  cube.rotation.y += 0.01 * debugParams.spinSpeed;
  renderer.render(scene, camera);

  stats.end();
  requestAnimationFrame(animate);
}
animate();
```

---

## 2. Advanced GUI with `Tweakpane`

`Tweakpane` provides modern design, graph monitors, tabs, and multi-page layouts:

```bash
npm install tweakpane
```

```javascript
import { Pane } from 'tweakpane';

const pane = new Pane({ title: 'Engine Parameters' });

const PARAMS = {
  speed: 0.5,
  theme: 'cyberpunk',
  color: { r: 0, g: 240, b: 255 },
  fps: 60
};

// Tabs
const tab = pane.addTab({
  pages: [{ title: 'Parameters' }, { title: 'Monitoring' }]
});

// Controls
tab.pages[0].addBinding(PARAMS, 'speed', { min: 0, max: 2, step: 0.05 });
tab.pages[0].addBinding(PARAMS, 'color', { color: { type: 'float' } });
tab.pages[0].addBinding(PARAMS, 'theme', {
  options: { Default: 'default', Cyberpunk: 'cyberpunk', Minimal: 'minimal' }
});

// Real-time Graph Monitor (Plots values over time)
tab.pages[1].addBinding(PARAMS, 'fps', {
  readonly: true,
  view: 'graph',
  min: 0,
  max: 120
});

// Save & Export Presets as JSON
const presetJson = pane.exportPreset();
```

---

## 3. Interactive `TransformControls` (Translate / Rotate / Scale)

Allows clicking and dragging 3D gizmo handles directly in the viewport:

```javascript
import { TransformControls } from 'three/addons/controls/TransformControls.js';

const transformControls = new TransformControls(camera, renderer.domElement);
transformControls.attach(targetMesh);
scene.add(transformControls);

// Disable OrbitControls while dragging the gizmo handles:
transformControls.addEventListener('dragging-changed', (event) => {
  orbitControls.enabled = !event.value;
});

// Keyboard shortcuts for mode switching:
window.addEventListener('keydown', (event) => {
  switch (event.key.toLowerCase()) {
    case 'w': transformControls.setMode('translate'); break;
    case 'e': transformControls.setMode('rotate'); break;
    case 'r': transformControls.setMode('scale'); break;
  }
});
```

---

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **OrbitControls moves when dragging TransformControls** | Gizmo drag events bleeding into camera controls | Add `transformControls.addEventListener('dragging-changed', e => orbit.enabled = !e.value)` |
| **GUI values not updating when code mutates object** | Missing two-way sync | Call `controller.listen()` or `gui.controllersRecursive().forEach(c => c.updateDisplay())` |
| **GUI controls overlap canvas touch events** | Event bubbling | `lil-gui` and `Tweakpane` handle this automatically, but ensure GUI z-index > canvas |
| **Memory leak when destroying scene** | GUI and Stats DOM elements not removed | Call `gui.destroy()` and `stats.dom.remove()` on cleanup |

---

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/vanilla-gui-studio.ts](./examples/vanilla-gui-studio.ts)
* Leva Controls (R3F): [skills/r3f-ui-controls-leva/SKILL.md](../r3f-ui-controls-leva/SKILL.md)
* Interaction & Controls: [01_threejs/08_interaction_and_controls.md](../../_docs/01_threejs/08_interaction_and_controls.md)
