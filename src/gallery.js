import * as THREE from 'three';

export const STAGE_HEIGHT = .15;
const HALF_PI = Math.PI / 2;

function roundedRectangle(width, depth, radius, offsetX = 0, offsetY = 0) {
  const x = width / 2, y = depth / 2;
  const shape = new THREE.Shape();
  const move = (a, b) => shape.moveTo(a + offsetX, b + offsetY);
  const line = (a, b) => shape.lineTo(a + offsetX, b + offsetY);
  const corner = (a, b, c, d) => shape.quadraticCurveTo(a + offsetX, b + offsetY, c + offsetX, d + offsetY);
  move(-x + radius, -y);
  line(x - radius, -y);
  corner(x, -y, x, -y + radius);
  line(x, y - radius);
  corner(x, y, x - radius, y);
  line(-x + radius, y);
  corner(-x, y, -x, y - radius);
  line(-x, -y + radius);
  corner(-x, -y, -x + radius, -y);
  return shape;
}

function addStage(add) {
  const face = new THREE.MeshStandardMaterial({ color: '#ded2bc', roughness: .61 });
  const edge = new THREE.MeshStandardMaterial({ color: '#9c8d77', roughness: .43, metalness: .35 });
  const rail = new THREE.MeshStandardMaterial({ color: '#857b6d', metalness: .72, roughness: .38 });
  const channel = new THREE.MeshStandardMaterial({ color: '#796e60', roughness: .72 });
  const outline = roundedRectangle(10.1, 4.06, 1.52);
  const base = new THREE.ExtrudeGeometry(outline, { depth: .101, bevelEnabled: true,
    bevelThickness: .016, bevelSize: .022, bevelSegments: 3, curveSegments: 24 });
  add(base, edge, 0, .016, 0).rotation.x = -HALF_PI;

  // The top skin has actual cutouts. The guide strips sit slightly below its face.
  const deck = roundedRectangle(10.1, 4.06, 1.52);
  const trackRuns = [[-4.4, -1.55], [1.55, 4.4]];
  for (const z of [-.52, .52]) {
    for (const [start, end] of trackRuns) {
      const x = (start + end) / 2;
      const length = end - start;
      deck.holes.push(roundedRectangle(length, .112, .035, x, -z));
      add(new THREE.BoxGeometry(length, .008, .105), channel, x, STAGE_HEIGHT - .02, z);
      add(new THREE.BoxGeometry(length - .04, .009, .057), rail, x, STAGE_HEIGHT - .014, z);
    }
  }
  add(new THREE.ExtrudeGeometry(deck, { depth: .026, bevelEnabled: false, curveSegments: 24 }),
    face, 0, STAGE_HEIGHT - .026, 0).rotation.x = -HALF_PI;
}

export function addGallery(scene) {
  const ivory = new THREE.MeshStandardMaterial({
    color: '#ddd0bc', roughness: .76, side: THREE.DoubleSide,
  });

  const diffuser = new THREE.MeshStandardMaterial({
    color: '#fff2da', emissive: '#ffedd4', emissiveIntensity: 1.05,
    roughness: .67, side: THREE.DoubleSide,
  });
  const architecture = new THREE.Group();
  scene.add(architecture);
  let mount = scene;
  function add(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mount.add(mesh);
    return mesh;
  }

  const ceilingHeight = 4.98;
  const floorRadius = 9.2;
  const profile = [new THREE.Vector2(floorRadius, 0)];
  for (let i = 1; i <= 24; i++) {
    const angle = i * HALF_PI / 24;
    profile.push(new THREE.Vector2(floorRadius + 1.5 * Math.sin(angle), 1.5 * (1 - Math.cos(angle))));
  }
  for (let i = 0; i <= 18; i++) {
    const angle = i * HALF_PI / 18;
    profile.push(new THREE.Vector2(9.85 + .85 * Math.cos(angle), ceilingHeight - .85 + .85 * Math.sin(angle)));
  }
  add(new THREE.CircleGeometry(60, 160), ivory, 0, 0, 0).rotation.x = -HALF_PI;
  mount = architecture;
  // Interior faces stay visible across the full orbit. The camera can look
  // through the front of the shell without exposing a cut edge.
  const wall = ivory.clone();
  wall.side = THREE.BackSide;
  add(new THREE.LatheGeometry(profile, 160), wall, 0, 0, 0);

  const ceiling = new THREE.Shape();
  ceiling.absarc(0, 0, 9.85, 0, Math.PI * 2, false);
  ceiling.closePath();
  const aperture = new THREE.Path();
  const lampDepth = 4.55;
  const lampRadius = 4.12;
  aperture.absarc(0, lampDepth, lampRadius, 0, Math.PI * 2, true);
  ceiling.holes.push(aperture);
  const ceilingFinish = ivory.clone();
  ceilingFinish.side = THREE.BackSide;
  add(new THREE.ShapeGeometry(ceiling, 96), ceilingFinish, 0, ceilingHeight, 0).rotation.x = -HALF_PI;
  const cove = add(new THREE.TorusGeometry(9.55, .015, 8, 128, Math.PI), diffuser, 0, .05, 0);
  cove.rotation.x = -HALF_PI;
  cove.material = diffuser.clone();
  cove.material.emissiveIntensity = .4;

  // Revolve the bevel and the stepped interior as one recessed fixture.
  const housing = new THREE.MeshStandardMaterial({
    color: '#d6bea0', metalness: .16, roughness: .46, side: THREE.DoubleSide,
  });
  const recess = [
    [4.26, .005], [4.20, -.063], [4.04, -.067], [3.94, -.027],
    [3.82, .09], [3.7, .18], [3.62, .19],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
  add(new THREE.LatheGeometry(recess, 128), housing, 0, ceilingHeight, -lampDepth);

  // A warm edge and softer center give the large diffuser depth without bloom.
  const lens = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  const lensProfile = [
    [0, .255], [1.15, .247], [2.35, .222], [3.02, .182],
    [3.45, .134], [3.64, .104], [3.72, .096],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
  const lensGeometry = new THREE.LatheGeometry(lensProfile, 128);
  const positions = lensGeometry.attributes.position;
  const color = new THREE.Color();
  const inner = new THREE.Color('#f7cfaa');
  const edge = new THREE.Color('#fff9e8');
  const colors = [];
  for (let i = 0; i < positions.count; i++) {
    const r = Math.hypot(positions.getX(i), positions.getZ(i));
    color.copy(inner).lerp(edge, Math.pow(r / 3.72, 2.1));
    colors.push(color.r, color.g, color.b);
  }
  lensGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  add(lensGeometry, lens, 0, ceilingHeight, -lampDepth);
  const trimLight = add(new THREE.TorusGeometry(4.53, .025, 8, 128),
    diffuser, 0, ceilingHeight - .018, -lampDepth);
  trimLight.rotation.x = HALF_PI;

  mount = scene;
  addStage(add);
  return architecture;
}
