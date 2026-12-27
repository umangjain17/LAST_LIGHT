import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SNOW_COUNT, WORLD_HALF } from './config.js';

const lambert = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
const roof = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).toNonIndexed();
roof.computeVertexNormals();
const cone = new THREE.ConeGeometry(1, 1, 20);
const wreath = new THREE.TorusGeometry(0.2, 0.07, 6, 14);
const ball = new THREE.SphereGeometry(1, 12, 9);

function add(parent, geo, mat, [x, y, z], [sx, sy, sz]) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

export function buildVillage(scene) {
  const colliders = []; // circles: {x, z, r, kind}
  const snowMat = lambert(0xeaf2ff), street = lambert(0x66739c), trunk = lambert(0x5a3a28);
  const leaf = lambert(0x1f6b4a), dark = lambert(0x2a2f45);
  const walls = [0xd9555a, 0xd9964f, 0x4f9ad1, 0x9a6fd1].map(lambert);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  // One bulb material per district: dark until relit
  const districts = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: 0x6b7399 }));
  const districtOf = (x, z) => (z > Math.abs(x) ? 0 : x < 0 ? 1 : 2);

  add(scene, box, snowMat, [0, -0.5, 0], [150, 1, 150]);
  [-22.5, 0, 22.5].forEach((p) => {
    add(scene, box, street, [p, 0.01, 0], [p ? 3 : 6, 0.02, 134]);
    add(scene, box, street, [0, 0.02, p], [134, 0.02, p ? 3 : 6]);
  });
  add(scene, new THREE.CylinderGeometry(9, 9, 0.1, 64), street, [0, 0.03, 0], [1, 1, 1]);

  function pine(x, z, s) {
    add(scene, box, trunk, [x, s * 0.4, z], [s * 0.3, s * 0.8, s * 0.3]);
    for (let i = 0; i < 3; i++)
      add(scene, cone, leaf, [x, s * (1.1 + i * 0.7), z], [s * (1.1 - i * 0.25), s * 1.1, s * (1.1 - i * 0.25)]);
    colliders.push({ x, z, r: s * 0.6, kind: 'tree' });
  }

  const slots = [-36, -27, -18, -9, 9, 18, 27, 36];
  slots.forEach((x, i) => [...slots, 46, 55].forEach((z, j) => {
    if ((i + j) % 2) { pine(x, z, 1.3); return; }
    const h = 2.4 + ((i * 3 + j) % 3) * 0.5;
    add(scene, box, walls[(i + j * 3) % 4], [x, h / 2, z], [3.4, h, 3.4]);
    add(scene, roof, snowMat, [x, h + 0.9, z], [3.1, 1.8, 3.1]);
    add(scene, box, trunk, [x, 0.7, z + 1.72], [0.8, 1.4, 0.1]);
    const glow = districts[districtOf(x, z)];
    [-1, 1].forEach((dx) => add(scene, box, glow, [x + dx, 1.4, z + 1.72], [0.6, 0.6, 0.1]));
    for (let k = -3; k <= 3; k++)
      add(scene, ball, glow, [x + k * 0.5, h - 0.1 - (k % 2 ? 0.15 : 0), z + 1.85], [0.1, 0.1, 0.1]);
    // Stone base, eaves, window frames, sills and a door wreath
    add(scene, box, dark, [x, 0.2, z], [3.7, 0.4, 3.7]);
    add(scene, box, trunk, [x, h, z], [3.9, 0.18, 3.9]);
    [-1, 1].forEach((dx) => {
      add(scene, box, trunk, [x + dx, 1.4, z + 1.71], [0.85, 0.85, 0.06]);
      add(scene, box, snowMat, [x + dx, 0.95, z + 1.8], [0.95, 0.14, 0.25]);
      add(scene, box, trunk, [x + dx, 1.4, z + 1.78], [0.06, 0.6, 0.03]);
    });
    add(scene, wreath, leaf, [x, 1.15, z + 1.8], [1, 1, 1]);
    // Chimney, door knob and soft snow drifts
    add(scene, box, walls[(i + j) % 4], [x + 1, h + 1.2, z - 0.6], [0.5, 1.4, 0.5]);
    add(scene, ball, snowMat, [x + 1, h + 1.95, z - 0.6], [0.36, 0.18, 0.36]);
    add(scene, ball, lampMat, [x + 0.22, 0.7, z + 1.8], [0.07, 0.07, 0.07]);
    [-1.7, 1.7].forEach((dx) => add(scene, ball, snowMat, [x + dx, 0, z + 1.4], [0.9, 0.45, 0.9]));
    colliders.push({ x, z, r: 2.2, kind: 'house' });
  }));

  [-30, -14, 14, 30].forEach((p) => [[p, 3.6], [-3.6, p]].forEach(([x, z]) => {
    add(scene, box, dark, [x, 1.6, z], [0.2, 3.2, 0.2]);
    add(scene, ball, lampMat, [x, 3.3, z], [0.35, 0.35, 0.35]);
    colliders.push({ x, z, r: 0.3, kind: 'lamp' });
  }));

  // Great tree: unlit until the finale
  pine(0, 0, 4);
  const treeLights = new THREE.MeshBasicMaterial({ color: 0x333a55 });
  for (let i = 0; i < 60; i++) {
    const t = i / 60, a = i * 0.9, r = 4.2 * (1 - t) + 0.4;
    add(scene, ball, treeLights, [Math.cos(a) * r, 3 + t * 9, Math.sin(a) * r], [0.18, 0.18, 0.18]);
  }

  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x8a7fb0, 2.4));
  const moon = new THREE.DirectionalLight(0xfff0d0, 1.4);
  moon.position.set(20, 30, 10);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.bias = -0.0005;
  Object.assign(moon.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 120 });
  scene.add(moon, moon.target);

  // Stars and moon, visible when looking up
  const sky = new Float32Array(1500).map((_, i) =>
    i % 3 === 1 ? 30 + Math.random() * 90 : (Math.random() - 0.5) * 340);
  const skyGeo = new THREE.BufferGeometry();
  skyGeo.setAttribute('position', new THREE.BufferAttribute(sky, 3));
  scene.add(new THREE.Points(skyGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, fog: false })));
  add(scene, ball, new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), [-60, 55, -120], [8, 8, 8]);

  // Keeps the shadow area centred on the player
  const light = ({ x, z }) => {
    moon.position.set(x + 20, 30, z + 10);
    moon.target.position.set(x, 0, z);
  };

  const points = new Float32Array(SNOW_COUNT * 3).map((_, i) =>
    i % 3 === 1 ? Math.random() * 25 : (Math.random() - 0.5) * WORLD_HALF * 2);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(points, 3));
  scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.14 })));

  function update(dt) {
    for (let i = 1; i < points.length; i += 3) {
      points[i] -= dt * 2;
      if (points[i] < 0) points[i] = 25;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  return { lambert, colliders, districts, treeLights, update, light, add, box, ball, cone };
}
