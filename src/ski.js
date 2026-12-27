// Ski resort: climb the slope, let go of the controls and glide down
import * as THREE from 'three';

const FOOT = 44, TOP = 62, HEIGHT = 8, NORTH = -40, SOUTH = -18, MID = -29;

export function buildSki(scene, village) {
  const { add, box, ball, cone, lambert, colliders } = village;
  const snow = lambert(0xf4f8ff), wood = lambert(0x8a5a3b), steel = lambert(0x3b4266);
  const red = lambert(0xd93b4a), blue = lambert(0x2867c7), skin = lambert(0xf0c29a);
  const heightAt = (x, z) => (z > NORTH && z < SOUTH && x > FOOT && x <= TOP
    ? ((x - FOOT) / (TOP - FOOT)) * HEIGHT : 0);

  const run = TOP - FOOT, angle = Math.atan2(HEIGHT, run);
  add(scene, box, snow, [(FOOT + TOP) / 2, HEIGHT / 2 - 0.3, MID], [Math.hypot(run, HEIGHT), 0.5, 22])
    .rotation.z = angle;
  add(scene, box, wood, [TOP + 0.6, HEIGHT / 2, MID], [1, HEIGHT, 22]);
  // Fences keep players on the slope, entering from the bottom only
  [NORTH, SOUTH].forEach((z) => {
    for (let x = FOOT; x <= TOP; x += 1) {
      colliders.push({ x, z, r: 0.5, kind: 'wall' });
      if (x % 3 === 0) add(scene, box, red, [x, heightAt(x, MID) + 0.7, z], [0.2, 1.4, 0.2]);
    }
  });
  // Lodge at the foot, pines on top
  add(scene, box, wood, [40, 1.8, -43], [6, 3.6, 4]);
  add(scene, cone, snow, [40, 5, -43], [5, 2.8, 4]);
  colliders.push({ x: 40, z: -43, r: 3.4, kind: 'house' });
  for (let z = -38; z <= -20; z += 6) add(scene, cone, lambert(0x2e9e66), [65, HEIGHT + 2, z], [1.6, 4, 1.6]);

  [46, 53, 60].forEach((x) => add(scene, box, steel, [x, heightAt(x, MID) + 2.5, -39], [0.3, 5, 0.3]));
  const chairs = Array.from({ length: 4 }, () => {
    const chair = add(scene, box, red, [FOOT, 4, -39], [1.2, 0.8, 0.8]);
    chair.userData.dynamic = true;
    return chair;
  });
  const skiers = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.Group();
    add(g, box, i % 2 ? red : blue, [0, 1, 0], [0.6, 0.9, 0.4]);
    add(g, ball, skin, [0, 1.7, 0], [0.3, 0.3, 0.3]);
    [-0.25, 0.25].forEach((z) => add(g, box, steel, [0, 0.45, z], [1.8, 0.08, 0.14]));
    scene.add(g);
    return g;
  });

  function update(time) {
    chairs.forEach((c, i) => {
      const x = FOOT + ((time * 2 + i * 4.5) % run);
      c.position.set(x, heightAt(x, MID) + 4, -39);
    });
    skiers.forEach((g, i) => {
      const x = TOP - ((time * (4 + i) + i * 7) % run), z = -30 + i * 2.5 + Math.sin(time * 2 + i) * 2;
      g.position.set(x, heightAt(x, z) - 0.3, z);
      g.rotation.z = angle;
    });
  }
  return { update, heightAt };
}
