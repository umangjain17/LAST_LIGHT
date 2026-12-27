// Orbit camera: drag to look, scroll to zoom, Q/R to turn
import * as THREE from 'three';

export function createCamera(canvas) {
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
  const view = { yaw: 0, pitch: 0.45, distance: 14 };
  const clamp = THREE.MathUtils.clamp;
  const turning = new Set();
  let last = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    last = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (last?.id !== e.pointerId) return;
    view.yaw -= (e.clientX - last.x) * 0.006;
    view.pitch = clamp(view.pitch + (e.clientY - last.y) * 0.004, 0.05, 1.2);
    last.x = e.clientX; last.y = e.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => (last = null));
  canvas.addEventListener('wheel', (e) => {
    view.distance = clamp(view.distance + e.deltaY * 0.01, 7, 30);
  }, { passive: true });
  addEventListener('keydown', (e) => turning.add(e.code));
  addEventListener('keyup', (e) => turning.delete(e.code));
  addEventListener('blur', () => turning.clear());

  const goal = new THREE.Vector3();
  function follow(target, dt, colliders) {
    view.yaw += ((turning.has('KeyQ') ? 1 : 0) - (turning.has('KeyR') ? 1 : 0)) * dt * 2;
    let distance = view.indoor ? Math.min(view.distance, 8) : view.distance;
    const blocked = (d) => {
      const reach = Math.cos(view.pitch) * d;
      const x = target.x + Math.sin(view.yaw) * reach, z = target.z + Math.cos(view.yaw) * reach;
      return colliders.some((c) => c.tall && Math.hypot(x - c.x, z - c.z) < c.r + 1);
    };
    while (distance > 3 && blocked(distance)) distance -= 0.5;
    const flat = Math.cos(view.pitch) * distance;
    goal.set(target.x + Math.sin(view.yaw) * flat, target.y + 2 + Math.sin(view.pitch) * distance,
      target.z + Math.cos(view.yaw) * flat);
    camera.position.lerp(goal, 1 - Math.exp(-12 * dt));
    camera.lookAt(target.x, target.y + 2.5, target.z);
  }
  // Turns screen-relative input into world directions
  const toWorld = ({ x, z }) => {
    const c = Math.cos(view.yaw), s = Math.sin(view.yaw);
    return { x: x * c + z * s, z: z * c - x * s };
  };
  return { camera, view, follow, toWorld };
}
