import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { computeMikkTSpaceTangents } from 'three-stdlib';

export async function loadBlenderAsset(url: string, scene: THREE.Scene): Promise<THREE.Group> {
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene;

        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            // Compute MikkTSpace Tangents for accurate normal mapping
            if (mesh.geometry && mesh.geometry.attributes.normal && mesh.geometry.attributes.uv) {
              try {
                computeMikkTSpaceTangents(mesh.geometry);
              } catch (e) {
                // Fallback if tangent generation fails
              }
            }

            // Ensure proper color spaces
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
            if (mat.emissiveMap) mat.emissiveMap.colorSpace = THREE.SRGBColorSpace;

            // Linear data textures
            if (mat.normalMap) mat.normalMap.colorSpace = THREE.NoColorSpace;
            if (mat.roughnessMap) mat.roughnessMap.colorSpace = THREE.NoColorSpace;
            if (mat.metalnessMap) mat.metalnessMap.colorSpace = THREE.NoColorSpace;
            if (mat.aoMap) {
              mat.aoMap.colorSpace = THREE.NoColorSpace;
              // If model doesn't have explicit uv2, clone uv attribute for aoMap
              if (!mesh.geometry.attributes.uv2 && mesh.geometry.attributes.uv) {
                mesh.geometry.setAttribute('uv2', mesh.geometry.attributes.uv);
              }
            }
          }
        });

        scene.add(model);
        resolve(model);
      },
      undefined,
      (err) => reject(err)
    );
  });
}
