import * as THREE from 'three';

// A quiet, seated virtual counterpart; it travels with its pod.
export function createSeatedPresence(yaw) {
  const figure = new THREE.Group();
  figure.name = 'virtual-counterpart';
  figure.rotation.y = yaw;
  const finish = new THREE.MeshStandardMaterial({
    color: '#b7b0a4', roughness: .78, metalness: 0,
  });
  function ellipsoid(position, scale) {
    const part = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), finish);
    part.position.set(...position);
    part.scale.set(...scale);
    part.castShadow = part.receiveShadow = true;
    figure.add(part);
  }
  function limb(start, end, radius) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const delta = b.clone().sub(a);
    const part = new THREE.Mesh(new THREE.CapsuleGeometry(radius, delta.length(), 6, 16), finish);
    part.position.copy(a).add(b).multiplyScalar(.5);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    part.castShadow = part.receiveShadow = true;
    figure.add(part);
  }
  ellipsoid([0, 1.77, -.12], [.145, .19, .15]);
  limb([0, 1.50, -.12], [0, 1.58, -.12], .075);
  ellipsoid([0, 1.30, -.13], [.25, .30, .16]);
  ellipsoid([0, 1.02, -.08], [.24, .13, .20]);
  for (const side of [-1, 1]) {
    limb([side * .13, 1.02, -.03], [side * .17, .99, .42], .105);
    limb([side * .17, .95, .44], [side * .17, .53, .56], .075);
    ellipsoid([side * .17, .47, .62], [.09, .065, .17]);
    limb([side * .24, 1.44, -.10], [side * .29, 1.13, .12], .065);
    limb([side * .29, 1.13, .12], [side * .18, 1.10, .39], .055);
    ellipsoid([side * .18, 1.10, .40], [.065, .045, .09]);
  }
  return figure;
}
