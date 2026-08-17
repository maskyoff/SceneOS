# Three.js Asset Loaders & Optimization

## 1. Production GLTF + Draco + KTX2 Setup

```javascript
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

const ktx2 = new KTX2Loader();
ktx2.setTranscoderPath('/basis/');
ktx2.detectSupport(renderer);

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(draco);
gltfLoader.setKTX2Loader(ktx2);

gltfLoader.load('/models/hero.glb', (gltf) => {
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material.map) child.material.map.colorSpace = THREE.SRGBColorSpace;
    }
  });
  scene.add(gltf.scene);
});
```

## 2. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Draco Decode Error** | Invalid decoder path | Set `draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')` |
| **Colors Washed Out on Model** | Texture imported with linear color space | Set `child.material.map.colorSpace = THREE.SRGBColorSpace` |
| **Asset Load Timeout / 404** | Missing public asset folder prefix | Ensure model path is relative to public: `'/models/hero.glb'` |
| **Textures Black on Mobile** | Texture exceeds max GPU size | Downscale textures to 2048x2048 using `gltf-transform` |

## 3. Connected Deep-Dive References
* Complete Loaders Guide: [01_threejs/06_loaders_and_assets.md](../../01_threejs/06_loaders_and_assets.md)
* Textures & HDR: [01_threejs/05_textures_and_environments.md](../../01_threejs/05_textures_and_environments.md)
* Model Optimizer Script: [skills/scripts/optimize-model.js](../scripts/optimize-model.js)
