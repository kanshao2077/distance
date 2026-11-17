import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

export async function loadExhibitModel(file) {
  const asset = await loader.loadAsync(import.meta.env.BASE_URL + 'assets/models/' + file);
  return asset.scene;
}

export function fitExhibitModel(model, { height, width, depth, yaw = 0 }) {
  const oriented = new THREE.Group();
  oriented.rotation.y = yaw;
  oriented.add(model);
  const bounds = new THREE.Box3().setFromObject(oriented, true);
  const size = bounds.getSize(new THREE.Vector3());
  if (Math.min(size.x, size.y, size.z) < .0001) {
    throw new Error('Exhibit model has an empty or degenerate bounding box');
  }
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = Math.min(height / size.y, width / size.x, depth / size.z);
  oriented.position.set(-center.x, -bounds.min.y, -center.z);
  const fitted = new THREE.Group();
  fitted.scale.setScalar(scale);
  fitted.add(oriented);
  return fitted;
}

export function enableExhibitShadows(model) {
  model.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
}
