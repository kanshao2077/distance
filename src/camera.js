import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createCameraRig(camera, canvas, reduced) {
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = !reduced;
  controls.dampingFactor = .075;
  controls.rotateSpeed = .55;
  controls.zoomSpeed = .65;
  controls.minAzimuthAngle = THREE.MathUtils.degToRad(-40);
  controls.maxAzimuthAngle = THREE.MathUtils.degToRad(40);
  // Polar angles are measured down from vertical: elevation is 8–50 degrees.
  controls.minPolarAngle = THREE.MathUtils.degToRad(40);
  controls.maxPolarAngle = THREE.MathUtils.degToRad(82);
  controls.target.set(0, 1.35, 0);
  controls.enabled = false;
  let entered = false, interacted = false, transition = null, elapsed = 0;
  const home = new THREE.Vector3();
  const experimentTarget = new THREE.Vector3(0, 1.35, 0);
  function introZoom() {
    return Math.min(1.25, camera.aspect * (innerWidth < 650 ? 2.27 : 1.29));
  }
  function position(intro = false) {
    const mobile = innerWidth < 650;
    const distance = mobile ? 29 : 14.25;
    const spherical = new THREE.Spherical(distance + (intro ? 3 : 0), intro ? 1.34 : mobile ? 1.47 : 1.43, 0);
    return new THREE.Vector3().setFromSpherical(spherical).add(experimentTarget);
  }
  function resize() {
    const mobile = innerWidth < 650;
    controls.minDistance = mobile ? 25 : 12.9;
    controls.maxDistance = mobile ? 33 : 21;
    home.copy(position());
    reset(!entered);
  }
  function reset(intro = false) {
    // Clear damping momentum before restoring the canonical view.
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(intro ? position(true) : home);
    controls.target.copy(experimentTarget);
    if (intro) {
      controls.target.y += innerWidth < 650 ? .38 : .8;
      if (innerWidth > innerHeight && innerHeight < 560) controls.target.x -= .55;
    }
    camera.zoom = intro ? introZoom() : 1;
    camera.updateProjectionMatrix();
    controls.update();
    controls.enableDamping = !reduced;
    transition = null;
  }
  controls.addEventListener('start', () => {
    interacted = true;
    if (transition) {
      transition = null;
      controls.target.copy(experimentTarget);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
    }
  });
  canvas.addEventListener('dblclick', () => {if(entered){interacted = true; reset();}});
  resize();
  return {
    controls,
    enter() {
      entered = true; interacted = false; elapsed = 0; controls.enabled = true;
      transition = {from:camera.position.clone(), target:controls.target.clone(), zoom:camera.zoom, time:0};
      if(reduced) reset();
    },
    restart() {entered = false; interacted = false; controls.enabled = false; reset(true);},
    resize,
    update(dt, active) {
      controls.enabled = entered && active;
      if(transition) {
        transition.time = Math.min(1, transition.time + dt / 1.25);
        const t = transition.time;
        const ease = t*t*(3-2*t);
        camera.position.lerpVectors(transition.from, home, ease);
        controls.target.lerpVectors(transition.target, experimentTarget, ease);
        camera.zoom = THREE.MathUtils.lerp(transition.zoom, 1, ease);
        camera.updateProjectionMatrix();
        if(t===1) transition = null;
      } else if(entered && active && !interacted && !reduced) {
        elapsed += dt;
        const s = new THREE.Spherical().setFromVector3(home.clone().sub(controls.target));
        s.theta += Math.sin(elapsed*.22)*.025;
        camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(controls.target));
      }
      controls.update();
    }
  };
}
