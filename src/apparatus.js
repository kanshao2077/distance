import * as THREE from 'three';

export function addShutters(stage) {
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.30, .055, 80),
    new THREE.MeshStandardMaterial({ color: '#d8cbbb', roughness: .52, metalness: .22 }),
  );
  base.position.y = .028;
  base.receiveShadow = true;
  stage.add(base);

  const marker = new THREE.Mesh(
    new THREE.CylinderGeometry(.56, .56, .008, 64),
    new THREE.MeshStandardMaterial({ color: '#b96334', roughness: .65 }),
  );
  marker.position.y = .06;
  stage.add(marker);

  const hingeFinish = new THREE.MeshStandardMaterial({ color: '#a88d73', metalness: .62, roughness: .37 });
  const layout = [
    [0, -.84, Math.PI, 2.67, .66, 3],
    [-.59, -.10, -.95, 2.30, .47, 5],
    [.59, -.10, .95, 2.30, .47, 5],
    [-.61, .57, -.24, 2.14, .43, 12],
    [.61, .57, .24, 2.14, .43, 12],
  ];
  const petals = layout.map(([x, z, yaw, height, width, angle], index) => {
    const mount = new THREE.Group();
    mount.position.set(x, .06, z);
    mount.rotation.y = yaw;
    stage.add(mount);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(.22, .028, .17), hingeFinish);
    foot.castShadow = true;
    foot.receiveShadow = true;
    mount.add(foot);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .17, 16), hingeFinish);
    pin.rotation.z = Math.PI / 2;
    pin.position.y = .048;
    pin.castShadow = true;
    mount.add(pin);

    const pivot = new THREE.Group();
    pivot.position.y = .05;
    mount.add(pivot);
    const outline = new THREE.Shape();
    outline.moveTo(-width * .44, 0);
    outline.bezierCurveTo(-width * 1.18, height * .16, -width * .91, height * .74, -width * .28, height * .97);
    outline.quadraticCurveTo(0, height * 1.045, width * .28, height * .97);
    outline.bezierCurveTo(width * .91, height * .74, width * 1.18, height * .16, width * .44, 0);
    outline.closePath();

    const geometry = new THREE.ExtrudeGeometry(outline, {
      depth: .022, bevelEnabled: true, bevelThickness: .012, bevelSize: .009,
      bevelSegments: 2, curveSegments: 20,
    });
    geometry.translate(0, 0, -.011);
    const face = new THREE.MeshPhysicalMaterial({
      color: '#fff1de', roughness: .63, transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false, forceSinglePass: true,
      emissive: '#c78451', emissiveIntensity: .075,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: '#ffeed7', roughness: .43, transparent: true, opacity: 0, depthWrite: false,
    });
    const shell = new THREE.Mesh(geometry, [face, rim]);
    shell.renderOrder = 1 + index;
    pivot.add(shell);
    return { pivot, face, rim, height, angle, fullScale: 1 };
  });

  return {
    installModule(model) {
      for (const petal of petals) {
        const imported = model.clone(true);
        imported.traverse(object => {
          if (object.isMesh) object.material = petal.face;
        });
        petal.pivot.clear();
        petal.pivot.add(imported);
        petal.fullScale = petal.height / 2.5;
      }
    },
    update(progress) {
      petals.forEach(({ pivot, face, rim, angle, fullScale }, index) => {
        const pair = Math.ceil(index / 2);
        const rise = THREE.MathUtils.smoothstep(progress, .10 + pair * .10, .62 + pair * .14);
        pivot.visible = rise > .002;
        pivot.rotation.x = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(77, angle, rise));
        pivot.scale.y = fullScale;
        face.opacity = .56 * Math.min(1, rise * 2.3);
        rim.opacity = .72 * Math.min(1, rise * 2.3);
      });
    },
  };
}

// The supplied GLB packs all finishes into one PBR atlas. Use its color and
// the pedestal height to tune each finish without replacing the original maps.
export function tunePodFinish(mesh, bounds) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const material of materials) {
    if (!material.isMeshStandardMaterial) continue;
    material.envMapIntensity = .92;
    material.roughness = 1;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.pedestalY = { value: bounds.min.y + (bounds.max.y - bounds.min.y) * .087 };
      shader.vertexShader = 'varying vec3 vPodSurface;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nvPodSurface = position;',
      );
      shader.fragmentShader = 'varying vec3 vPodSurface;\nuniform float pedestalY;\n' +
        shader.fragmentShader.replace('#include <metalnessmap_fragment>', `
          #include <metalnessmap_fragment>
          float fabric = smoothstep(.07, .20, diffuseColor.r - diffuseColor.b);
          float pedestal = (1.0 - smoothstep(pedestalY - .009, pedestalY + .016, vPodSurface.y)) * (1.0 - fabric);
          float brushed = sin(length(vPodSurface.xz) * 740.0) * .018;
          roughnessFactor = mix(mix(.27 + roughnessFactor * .15, .9, fabric), .34 + brushed, pedestal);
          metalnessFactor = mix(mix(.02, 0.0, fabric), .65, pedestal);
          diffuseColor.rgb *= mix(vec3(1.0, .985, .953), vec3(.72, .70, .67), pedestal);
        `);
    };
    material.customProgramCacheKey = () => 'distance-pod-finishes-v2';
    material.needsUpdate = true;
  }
}
