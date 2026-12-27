import * as THREE from 'three';
import { PLAYER, WORLD_HALF } from './config.js';

export function createPerson(village, color) {
  const { add, box, ball, cone, lambert } = village;
  const person = new THREE.Group();
  add(person, box, lambert(color), [0, 0.9, 0], [0.8, 1, 0.5]);
  add(person, box, lambert(0x2a2f45), [0, 0.2, 0], [0.6, 0.4, 0.4]);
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
  p.z = THREE.MathUtils.clamp(p.z + dir.z * step, -limit, limit);
  // Push out of any overlapping circle, so the player slides around it
  for (const c of colliders) {
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + PLAYER.radius;
    if (d < min && d > 0) { p.x = c.x + (dx / d) * min; p.z = c.z + (dz / d) * min; }
  }
  player.rotation.y = Math.atan2(dir.x, dir.z);
}
