import * as THREE from 'three';
import { PLAYER, WORLD_HALF, NORTH_LIMIT } from './config.js';

const capsule = new THREE.CapsuleGeometry(0.3, 0.5, 4, 12);

export function createPerson(village, color) {
  const { add, box, ball, cone, lambert } = village;
  const person = new THREE.Group();
  const coat = lambert(color), skin = lambert(0xf0c29a), white = lambert(0xffffff), black = lambert(0x222222);
  const red = lambert(0xb3263a), scarf = lambert(0x1f8f5a);
  add(person, capsule, coat, [0, 0.95, 0], [1.1, 0.8, 0.8]);
  add(person, box, black, [0, 0.72, 0], [0.74, 0.12, 0.56]);
  add(person, ball, skin, [0, 1.78, 0], [0.4, 0.42, 0.4]);
  add(person, ball, scarf, [0, 1.42, 0], [0.42, 0.14, 0.38]);
  add(person, box, scarf, [0.15, 1.15, 0.34], [0.18, 0.5, 0.08]);
  [-0.14, 0.14].forEach((x) => {
    add(person, ball, black, [x, 1.85, 0.37], [0.05, 0.07, 0.04]);
    add(person, ball, lambert(0xf08a8a), [x * 1.6, 1.71, 0.33], [0.08, 0.05, 0.04]);
  });
  add(person, ball, skin, [0, 1.76, 0.41], [0.07, 0.07, 0.07]);
  add(person, cone, red, [0, 2.37, 0], [0.4, 0.65, 0.4]);
  add(person, ball, white, [0, 2.07, 0], [0.43, 0.11, 0.43]);
  add(person, ball, white, [0, 2.72, 0], [0.13, 0.13, 0.13]);
  // Arms and legs hang from pivots so they can swing
  person.userData.limbs = [[-0.2, 0.55, 1, 0x2a2f45], [0.2, 0.55, -1, 0x2a2f45],
    [-0.54, 1.35, -1, color], [0.54, 1.35, 1, color]].map(([x, y, side, c]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    add(pivot, capsule, lambert(c), [0, -0.28, 0], [0.45, 0.36, 0.45]);
    add(pivot, ball, side && y > 1 ? skin : black, [0, -0.6, y > 1 ? 0 : 0.06], [0.14, 0.13, y > 1 ? 0.14 : 0.22]);
    person.add(pivot);
    return { pivot, side };
  });
  add(person, ball, lambert(0xf0c29a), [0, 1.75, 0], [0.38, 0.38, 0.38]);
  add(person, cone, lambert(0xb3263a), [0, 2.2, 0], [0.4, 0.6, 0.4]);
  add(person, box, lambert(0x222222), [0, 1.8, 0.36], [0.35, 0.08, 0.05]);
  return person;
}

export function createInput() {
  const keys = new Set(), stick = { x: 0, z: 0 };
  addEventListener('keydown', (e) => keys.add(e.code));
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  const pad = document.getElementById('stick'), knob = pad.firstElementChild;
  const move = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return;
    const r = pad.getBoundingClientRect();
    let x = (e.clientX - r.x - r.width / 2) / 45, z = (e.clientY - r.y - r.height / 2) / 45;
    const len = Math.max(1, Math.hypot(x, z));
    stick.x = x / len; stick.z = z / len;
    knob.style.transform = `translate(${stick.x * 32}px,${stick.z * 32}px)`;
  };
  pad.addEventListener('pointerdown', (e) => { pad.setPointerCapture(e.pointerId); move(e); });
  pad.addEventListener('pointermove', move);
  pad.addEventListener('lostpointercapture', () => { stick.x = stick.z = 0; knob.style.transform = ''; });

  const held = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  return () => ({
    x: stick.x + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    z: stick.z + held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
  });
}

export function movePlayer(player, dir, dt, colliders) {
  const len = Math.hypot(dir.x, dir.z);
  if (len < 0.1) return;
  const step = (PLAYER.speed * dt) / Math.max(1, len);
  const p = player.position, limit = WORLD_HALF;
  p.x = THREE.MathUtils.clamp(p.x + dir.x * step, -limit, limit);
  p.z = THREE.MathUtils.clamp(p.z + dir.z * step, NORTH_LIMIT, limit);
  // Push out of any overlapping circle, so the player slides around it
  for (const c of colliders) {
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + PLAYER.radius;
    if (d < min && d > 0) { p.x = c.x + (dx / d) * min; p.z = c.z + (dz / d) * min; }
  }
  player.rotation.y = Math.atan2(dir.x, dir.z);
}

export function animatePerson(person, time, walking) {
  person.userData.limbs.forEach(({ pivot, side }) => {
    pivot.rotation.x = walking ? Math.sin(time * 10) * 0.7 * side : Math.sin(time * 2) * 0.05 * side;
  });
}
