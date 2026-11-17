import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export function addStudioLighting(scene) {
  RectAreaLightUniformsLib.init();
  const key = new THREE.RectAreaLight(0xffe7cf, 3.1, 7, 5);
  key.position.set(0, 4.78, -2.6);
  key.lookAt(0, .3, 0);
  scene.add(key, new THREE.HemisphereLight(0xfff8ed, 0xa48d78, .85));

  // Area lights provide reflections and shading. A separate restrained shadow
  // light gives the PBR key a readable contact and cast shadow.
  const shadow = new THREE.DirectionalLight(0xffe9d2, .95);
  shadow.position.set(-2.5, 7, 3);
  shadow.castShadow = true;
  shadow.shadow.mapSize.set(2048, 2048);
  Object.assign(shadow.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, far: 23 });
  shadow.shadow.bias = -.00035;
  shadow.shadow.normalBias = .022;
  shadow.shadow.radius = 3;
  scene.add(shadow);

  const fill = new THREE.DirectionalLight(0xfff5eb, .38);
  fill.position.set(4, 2, 5);
  scene.add(fill);

  const bounce = new THREE.RectAreaLight(0xffc694, .62, 12, .45);
  bounce.position.set(0, .5, -8.6);
  bounce.lookAt(0, 1.5, 0);
  scene.add(bounce);
}

// A local shadow card anchors broad feet without another render pass.
let contactTexture;
export function addContactShadow(parent, width, depth, height, opacity) {
  if (!contactTexture) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(64, 64, 24, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(58,40,25,1)');
    gradient.addColorStop(.67, 'rgba(58,40,25,.34)');
    gradient.addColorStop(1, 'rgba(58,40,25,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    contactTexture = new THREE.CanvasTexture(canvas);
    contactTexture.colorSpace = THREE.SRGBColorSpace;
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: contactTexture, opacity, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = height;
  parent.add(shadow);
}
