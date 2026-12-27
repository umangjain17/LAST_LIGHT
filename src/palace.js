// Santa's palace in the city centre: walk-through hall with two elevators
import * as THREE from 'three';

const Z = -122, W = 12, D = 8, LIFT_HEIGHT = 9;
const FRONT = Z + D, BACK = Z - D;

export function buildPalace(scene, village) {
  const { add, box, ball, cone, lambert, colliders } = village;
  const wall = lambert(0xf3d9b1), stone = lambert(0xfff4dc), red = lambert(0xb3263a);
  const green = lambert(0x1f7a4d), gold = lambert(0xf2c14e), wood = lambert(0x7a4a2a);
  const snow = lambert(0xffffff), skin = lambert(0xf0c29a);
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  const bulbs = [0xff4d5e, 0x4ade80, 0x60c5ff, 0xffd34d].map((color) => new THREE.MeshBasicMaterial({ color }));
  const column = new THREE.CylinderGeometry(1, 1, 1, 24);
  const wreath = new THREE.TorusGeometry(1, 0.22, 10, 32);
  const roof = new THREE.Group();
  scene.add(roof);

  function block(x1, z1, x2, z2) {
    const w = Math.abs(x2 - x1) || 0.8, d = Math.abs(z2 - z1) || 0.8;
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2;
    add(scene, box, wall, [x, 5.5, z], [w, 11, d]);
    add(scene, box, red, [x, 0.6, z], [w + 0.3, 1.2, d + 0.3]);
    add(scene, box, gold, [x, 7.8, z], [w + 0.3, 0.3, d + 0.3]);
    add(scene, box, snow, [x, 11.2, z], [w + 0.6, 0.5, d + 0.6]);
    const n = Math.ceil(Math.max(w, d) / 0.8);
    for (let i = 0; i <= n; i++)
      colliders.push({ x: x1 + ((x2 - x1) * i) / n, z: z1 + ((z2 - z1) * i) / n, r: 0.4, kind: 'wall' });
  }
  [-W, W].forEach((x) => block(x, FRONT, x, BACK));
  [FRONT, BACK].forEach((z) => { block(-W, z, -3, z); block(3, z, W, z); });

  // Both entrances: lintel, windows, wreaths, columns and string lights
  [[FRONT, 1], [BACK, -1]].forEach(([z, out]) => {
    add(scene, box, wall, [0, 9.5, z], [6, 3, 0.8]);
    add(scene, wreath, green, [0, 9.4, z + out * 0.55], [1.1, 1.1, 1]);
    add(scene, ball, red, [0, 8.3, z + out * 0.75], [0.35, 0.3, 0.2]);
    [-9.5, -6, 6, 9.5].forEach((x) => [3.5, 6].forEach((y) => {
      add(scene, box, wood, [x, y, z + out * 0.45], [1.7, 1.9, 0.15]);
      add(scene, box, glow, [x, y, z + out * 0.55], [1.3, 1.5, 0.1]);
      add(scene, box, wood, [x, y, z + out * 0.62], [0.12, 1.5, 0.05]);
      add(scene, box, snow, [x, y - 1, z + out * 0.6], [1.9, 0.2, 0.4]);
    }));
    [-3.4, 3.4].forEach((x) => {
      add(scene, column, stone, [x, 4, z + out * 0.9], [0.45, 8, 0.45]);
      add(scene, ball, gold, [x, 8.3, z + out * 0.9], [0.55, 0.55, 0.55]);
    });
    for (let i = 0; i <= 40; i++)
      add(scene, ball, bulbs[i % 4], [-W + i * 0.6, 10.5 - Math.abs(Math.sin(i * 0.63)) * 0.5, z + out * 0.6], [0.16, 0.16, 0.16]);
    [-8, 8].forEach((x) => {
      [0, 1, 2].forEach((k) => add(scene, cone, green, [x, 1.4 + k, z + out * 3], [1.4 - k * 0.3, 1.6, 1.4 - k * 0.3]));
      add(scene, ball, gold, [x, 4.5, z + out * 3], [0.25, 0.25, 0.25]);
      colliders.push({ x, z: z + out * 3, r: 1.2, kind: 'tree' });
    });
  });

  // Corner turrets and the central spire
  [-W, W].forEach((x) => [FRONT, BACK].forEach((z) => {
    add(scene, column, stone, [x, 7.5, z], [1.6, 15, 1.6]);
    [5, 10, 15].forEach((y) => add(scene, column, gold, [x, y, z], [1.75, 0.3, 1.75]));
    add(scene, cone, red, [x, 17.8, z], [2.3, 5.6, 2.3]);
    add(scene, ball, snow, [x, 20.7, z], [0.45, 0.45, 0.45]);
  }));
  add(roof, cone, red, [0, 15.5, Z], [11, 8, 9]);
  add(roof, column, stone, [0, 19, Z], [2, 5, 2]);
  add(roof, cone, green, [0, 24, Z], [3, 6, 3]);
  add(roof, ball, gold, [0, 27.4, Z], [0.8, 0.8, 0.8]);

  // Hall: floor, carpet, throne, Santa and gifts
  add(scene, box, wood, [0, 0.05, Z], [W * 2 - 0.8, 0.05, D * 2 - 0.8]);
  add(scene, box, red, [0, 0.09, Z], [4, 0.05, D * 2 + 4]);
  const tz = BACK + 2;
  add(scene, box, gold, [-4.6, 2, tz - 0.6], [2.4, 4, 0.5]);
  add(scene, box, red, [-4.6, 1.3, tz], [1.3, 1.5, 0.9]);
  add(scene, ball, skin, [-4.6, 2.5, tz], [0.48, 0.48, 0.48]);
  add(scene, ball, snow, [-4.6, 2.15, tz + 0.35], [0.42, 0.5, 0.25]);
  add(scene, cone, red, [-4.6, 3.3, tz], [0.55, 0.9, 0.55]);
  for (let i = 0; i < 10; i++) {
    const x = 3.5 + (i % 4) * 1.1, y = 0.55 + (i > 7 ? 0.9 : 0), z = BACK + 1.4 + Math.floor(i / 4) * 1.1;
    add(scene, box, bulbs[i % 4], [x, y, z], [0.85, 0.85, 0.85]);
    add(scene, box, snow, [x, y + 0.01, z], [0.18, 0.88, 0.88]);
  }

  const lifts = [-8.5, 8.5].map((x) => {
    [-1.4, 1.4].forEach((dx) => add(scene, column, gold, [x + dx, 5, Z - 1.4], [0.12, 10, 0.12]));
    const mesh = add(scene, box, gold, [x, 0.15, Z], [2.8, 0.2, 2.8]);
    mesh.userData.dynamic = true;
    return { x, mesh, time: 0, armed: true };
  });

  // Returns the player's height and whether they are riding or indoors
  function update(dt, player) {
    const inside = Math.abs(player.x) < W && player.z < FRONT && player.z > BACK;
    roof.visible = !inside;
    wall.transparent = inside;
    wall.opacity = inside ? 0.3 : 1;
    let height = 0, riding = false;
    lifts.forEach((lift) => {
      const on = Math.hypot(player.x - lift.x, player.z - Z) < 1.3;
      if (on && lift.armed && !lift.time) { lift.time = 0.001; lift.armed = false; }
      if (!on && !lift.time) lift.armed = true;
      if (!lift.time) return;
      lift.time += dt; // 3s up, 3s wait, 3s down
      const t = lift.time;
      const y = LIFT_HEIGHT * Math.max(0, Math.min(1, t / 3, (9 - t) / 3));
      lift.mesh.position.y = 0.15 + y;
      height = y; riding = true;
      if (t >= 9) lift.time = 0;
    });
    return { height, riding, inside };
  }
  return { update };
}
