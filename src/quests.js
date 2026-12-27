// Each villager lost three presents. Return them to relight the district.
import * as THREE from 'three';
import { VILLAGERS } from './config.js';
import { beep } from './audio.js';

const SPOTS = [[[0, 40], [-12, 22.5], [14, 22.5]], [[-22.5, 12], [-40, 0], [-22.5, -14]], [[22.5, 12], [40, 0], [22.5, -14]]];
const DECOR = [[[-4, 18], [4, 32], [-18, 22.5], [20, 22.5], [4, 44]], [[-18, 4], [-32, -4], [-22.5, 6], [-42, 4], [-14, -4]],
  [[18, 4], [32, -4], [22.5, 6], [42, 4], [14, -4]]];

export function createQuests(scene, village) {
  const { add, box, ball, cone, lambert } = village;
  const red = lambert(0xd93b4a), green = lambert(0x1f8f5a), white = lambert(0xffffff);
  const gold = lambert(0xf2c14e), black = lambert(0x222233);
  const cane = new THREE.CylinderGeometry(1, 1, 1, 10), hook = new THREE.TorusGeometry(0.45, 0.14, 8, 16, Math.PI);
  const group = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    return g;
  };
  function present(g, x, size, wrap) {
    add(g, box, wrap, [x, size / 2, 0], [size, size, size]);
    add(g, box, gold, [x, size / 2 + 0.02, 0], [size * 0.2, size * 1.03, size * 1.03]);
    [-1, 1].forEach((s) => add(g, ball, gold, [x + s * size * 0.2, size * 1.1, 0], [size * 0.22, size * 0.14, size * 0.14]));
  }

  const quests = VILLAGERS.map((_, i) => {
    const items = SPOTS[i].map(([x, z]) => {
      const g = group(x, z);
      present(g, 0, 0.9, [red, green, red][i]);
      g.visible = false;
      return g;
    });
    // Candy canes, snowman and gift pile that pop up when the district is lit
    const decor = DECOR[i].map(([x, z], k) => {
      const g = group(x + 1.6, z);
      if (k % 3 === 0) { present(g, 0, 1.2, red); present(g, 1.1, 0.8, green); present(g, -1, 0.6, white); }
      if (k % 3 === 1) {
        for (let n = 0; n < 8; n++) add(g, cane, n % 2 ? red : white, [0, n * 0.35 + 0.18, 0], [0.14, 0.35, 0.14]);
        add(g, hook, red, [0.45, 2.8, 0], [1, 1, 1]);
      }
      if (k % 3 === 2) {
        [[0.6, 0.7], [1.5, 0.48], [2.15, 0.34]].forEach(([y, r]) => add(g, ball, white, [0, y, 0], [r, r, r]));
        add(g, cone, black, [0, 2.7, 0], [0.3, 0.55, 0.3]);
        add(g, box, red, [0, 1.85, 0], [0.75, 0.15, 0.75]);
      }
      g.visible = false;
      return g;
    });
    return { state: 'new', items, decor, age: 0 };
  });

  const left = (q) => q.items.filter((g) => g.visible);
  function lineFor(i) {
    const q = quests[i];
    if (q.state === 'new') return `${VILLAGERS[i].line} First, could you find my 3 lost presents?`;
    if (q.state === 'done') return 'Look how it sparkles! Merry Christmas, friend.';
    return left(q).length ? `Still ${left(q).length} to find. Follow the gold arrow!` : 'All three! Watch our street light up.';
  }
  // Called when a chat closes. Returns true when the quest is handed in.
  function advance(i) {
    const q = quests[i];
    if (q.state === 'new') { q.state = 'active'; q.items.forEach((g) => (g.visible = true)); }
    else if (q.state === 'active' && !left(q).length) return true;
    return false;
  }
  function celebrate(i) {
    const q = quests[i];
    q.state = 'done';
    q.items.forEach((g) => (g.visible = false));
    q.decor.forEach((g) => (g.visible = true));
    [523, 659, 784, 1047].forEach((f, n) => setTimeout(() => beep(f, 0.3), n * 130));
  }
  // What the arrow points at, plus the objective text
  function goal(from) {
    const active = quests.findIndex((q) => q.state === 'active');
    const villager = (i) => new THREE.Vector3(VILLAGERS[i].pos[0], 0, VILLAGERS[i].pos[1]);
    if (active >= 0) {
      const items = left(quests[active]).sort((a, b) => a.position.distanceTo(from) - b.position.distanceTo(from));
      const found = 3 - items.length;
      return items.length ? { found, pos: items[0].position, text: `Find presents: ${found}/3` }
        : { found, pos: villager(active), text: `Return to ${VILLAGERS[active].name}` };
    }
    const next = quests.findIndex((q) => q.state === 'new');
    return next < 0 ? { pos: null, text: 'The village is glowing!' }
      : { pos: villager(next), text: `Visit ${VILLAGERS[next].name}` };
  }
  function update(dt, time, player) {
    quests.forEach((q) => {
      left(q).forEach((g) => {
        g.rotation.y = time * 1.5;
        g.position.y = 0.3 + Math.sin(time * 3) * 0.2;
        if (Math.hypot(player.x - g.position.x, player.z - g.position.z) < 1.5) { g.visible = false; beep(880); }
      });
      if (q.state === 'done' && q.age < 1) {
        q.age = Math.min(1, q.age + dt);
        q.decor.forEach((g) => g.scale.setScalar(q.age * (1 + Math.sin(q.age * Math.PI) * 0.3)));
      }
    });
  }
  return { lineFor, advance, celebrate, goal, update };
}
