import * as THREE from 'three';

export function createProceduralBatchedCity(scene: THREE.Scene): THREE.BatchedMesh {
  const buildingTypes = 4;
  const totalBuildings = 200;

  const geometries: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(2, 6, 2),   // Office Tower
    new THREE.BoxGeometry(3, 3, 3),   // Commercial Block
    new THREE.CylinderGeometry(1, 1.2, 8, 16), // Cylindrical Skyscraper
    new THREE.ConeGeometry(1.5, 4, 8) // Spire Tower
  ];

  // Calculate buffer requirements
  let vertexTotal = 0;
  let indexTotal = 0;

  geometries.forEach((g) => {
    vertexTotal += g.attributes.position.count * (totalBuildings / buildingTypes);
    if (g.index) indexTotal += g.index.count * (totalBuildings / buildingTypes);
  });

  const material = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.2,
    metalness: 0.8
  });

  const batchedMesh = new THREE.BatchedMesh(
    totalBuildings,
    vertexTotal + 1000,
    indexTotal + 1000,
    material
  );

  // Register base geometry prototypes
  const geoIds = geometries.map((g) => batchedMesh.addGeometry(g));

  const dummy = new THREE.Object3D();
  let instanceCount = 0;

  for (let x = -10; x <= 10; x += 2.5) {
    for (let z = -10; z <= 10; z += 2.5) {
      if (instanceCount >= totalBuildings) break;

      const randomType = Math.floor(Math.random() * buildingTypes);
      const protoId = geoIds[randomType];

      dummy.position.set(
        x + (Math.random() - 0.5) * 0.5,
        0,
        z + (Math.random() - 0.5) * 0.5
      );
      dummy.scale.set(1, 0.5 + Math.random() * 1.5, 1);
      dummy.rotation.y = (Math.floor(Math.random() * 4) * Math.PI) / 2;
      dummy.updateMatrix();

      // Allocate instance of geometry
      const instId = batchedMesh.addInstance(protoId);
      batchedMesh.setMatrixAt(instId, dummy.matrix);
      instanceCount++;
    }
  }

  batchedMesh.computeBoundingSphere();
  batchedMesh.castShadow = true;
  batchedMesh.receiveShadow = true;

  scene.add(batchedMesh);
  return batchedMesh;
}
