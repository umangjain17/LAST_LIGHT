import * as THREE from 'three';
import { SNOW_COUNT, WORLD_HALF } from './config.js';

const lambert = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = new THREE.BoxGeometry(1, 1, 1);
const roof = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4);
const cone = new THREE.ConeGeometry(1, 1, 7);
const ball = new THREE.SphereGeometry(1, 6, 4);

function add(parent, geo, mat, [x, y, z], [sx, sy, sz]) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

export function buildVillage(scene) {
  const colliders = []; // circles: {x, z, r, kind}
  const snowMat = lambert(0xc9d6ee), street = lambert(0x66739c), trunk = lambert(0x5a3a28);
  const leaf = lambert(0x1f6b4a), dark = lambert(0x2a2f45);
  const walls = [0x9c4a4a, 0x8a6a4f, 0x4f6d8a, 0x6f5a86].map(lambert);
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  // One bulb material per district: dark until relit
  const districts = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: 0x333a55 }));
  const districtOf = (x, z) => (z > Math.abs(x) ? 0 : x < 0 ? 1 : 2);

  add(scene, box, snowMat, [0, -0.5, 0], [110, 1, 110]);
  [-22.5, 0, 22.5].forEach((p) => {
    add(scene, box, street, [p, 0.01, 0], [p ? 3 : 6, 0.02, 90]);
    add(scene, box, street, [0, 0.02, p], [90, 0.02, p ? 3 : 6]);
  });
  add(scene, new THREE.CylinderGeometry(9, 9, 0.1, 16), street, [0, 0.03, 0], [1, 1, 1]);

  function pine(x, z, s) {
    add(scene, box, trunk, [x, s * 0.4, z], [s * 0.3, s * 0.8, s * 0.3]);
    for (let i = 0; i < 3; i++)
      add(scene, cone, leaf, [x, s * (1.1 + i * 0.7), z], [s * (1.1 - i * 0.25), s * 1.1, s * (1.1 - i * 0.25)]);
    colliders.push({ x, z, r: s * 0.6, kind: 'tree' });
  }

  const slots = [-36, -27, -18, -9, 9, 18, 27, 36];
  slots.forEach((x, i) => slots.forEach((z, j) => {
    if ((i + j) % 2) { pine(x, z, 1.3); return; }
    const h = 2.4 + ((i * 3 + j) % 3) * 0.5;
    add(scene, box, walls[(i + j * 3) % 4], [x, h / 2, z], [3.4, h, 3.4]);
    add(scene, roof, snowMat, [x, h + 0.9, z], [3.1, 1.8, 3.1]);
    add(scene, box, trunk, [x, 0.7, z + 1.72], [0.8, 1.4, 0.1]);
    const glow = districts[districtOf(x, z)];
    [-1, 1].forEach((dx) => add(scene, box, glow, [x + dx, 1.4, z + 1.72], [0.6, 0.6, 0.1]));
    for (let k = -3; k <= 3; k++)
      add(scene, ball, glow, [x + k * 0.5, h - 0.1 - (k % 2 ? 0.15 : 0), z + 1.85], [0.1, 0.1, 0.1]);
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

  scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x33406b, 1.8));
  const moon = new THREE.DirectionalLight(0xdfe8ff, 0.9);
  moon.position.set(20, 30, 10);
  scene.add(moon);

  const points = new Float32Array(SNOW_COUNT * 3).map((_, i) =>
    i % 3 === 1 ? Math.random() * 25 : (Math.random() - 0.5) * WORLD_HALF * 2);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(points, 3));
  scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18 })));

  function update(dt) {
    for (let i = 1; i < points.length; i += 3) {
      points[i] -= dt * 2;
      if (points[i] < 0) points[i] = 25;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  return { colliders, districts, treeLights, update, add, box, ball, cone, lambert };
}
