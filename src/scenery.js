// Extra areas and moving characters: square, forest, decorated tree, Santas, reindeer
import * as THREE from 'three';

export function buildScenery(scene, village) {
  const { add, box, ball, cone, lambert, colliders } = village;
  const basic = (color) => new THREE.MeshBasicMaterial({ color });
  const red = lambert(0xd93b4a), white = lambert(0xffffff), skin = lambert(0xf0c29a);
  const brown = lambert(0x9a6338), dark = lambert(0x3a2a2a), leaf = lambert(0x2e9e66);
  const gold = basic(0xffd34d);
  const brights = [0xff5d6c, 0x5ee08a, 0x6cc7ff, 0xffd34d, 0xff8ae2].map(basic);
  const group = (x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    scene.add(g);
    return g;
  };

  // Christmas tree: baubles, star and presents
  for (let i = 0; i < 70; i++) {
    const t = i / 70, a = i * 2.4, r = 4 * (1 - t) + 0.5;
    add(scene, ball, brights[i % 5], [Math.cos(a) * r, 3.4 + t * 8.4, Math.sin(a) * r], [0.25, 0.25, 0.25]);
  }
  const star = add(scene, new THREE.OctahedronGeometry(1), gold, [0, 15, 0], [1.1, 1.4, 0.4]);
  star.userData.dynamic = true;
  for (let i = 0; i < 10; i++) {
    const a = i * 0.63, x = Math.cos(a) * 2.6, z = Math.sin(a) * 2.6;
    add(scene, box, brights[i % 5], [x, 0.45, z], [0.9, 0.8, 0.9]);
    add(scene, box, white, [x, 0.46, z], [0.2, 0.85, 0.95]);
  }

  // Warm pools of light and string lights along the main streets
  const glow = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.22, depthWrite: false });
  const disc = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
  [-30, -14, 14, 30].forEach((p) => [[p, 3.6], [-3.6, p]].forEach(([x, z]) =>
    add(scene, disc, glow, [x, 0.08, z], [3, 1, 3])));
  for (let p = -44; p <= 44; p += 1.5) {
    const sag = Math.abs(Math.sin(p)) * 0.5, m = brights[Math.abs(Math.round(p / 1.5)) % 5];
    add(scene, ball, m, [p, 3.8 + sag, -3.6], [0.14, 0.14, 0.14]);
    add(scene, ball, m, [3.6, 3.8 + sag, p], [0.14, 0.14, 0.14]);
  }

  // Jingle Square: towers with animated billboards (all original signs)
  add(scene, box, lambert(0x8b93b8), [0, 0.05, -51], [86, 0.05, 14]);
  const signs = ['MERRY & BRIGHT', 'HOT COCOA 24/7', 'SNOW SALE', 'JINGLE SQUARE', 'NORTH POLE TV'];
  const boards = signs.map((text, i) => {
    const x = [-44, -27, -11, 11, 27][i], h = 11 + (i % 3) * 3;
    add(scene, box, lambert(0x4a5590), [x, h / 2, -61], [12, h, 6]);
    for (let y = 1.5; y < 4; y += 1.6)
      for (let dx = -4; dx <= 4; dx += 2) add(scene, box, gold, [x + dx, y, -57.9], [1, 0.9, 0.1]);
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 96;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    add(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex }), [x, 7, -57.9], [11, 4.2, 1]);
    for (let dx = -4; dx <= 4; dx += 4) colliders.push({ x: x + dx, z: -61, r: 3.2, kind: 'house' });
    return { text, tex, ctx: canvas.getContext('2d') };
  });
  let frame = -1;
  function paint(n) {
    const colors = ['#d93b4a', '#1f8f5a', '#2867c7', '#8a3fb5', '#c77a12'];
    boards.forEach(({ text, tex, ctx }, i) => {
      ctx.fillStyle = colors[(i + n) % 5]; ctx.fillRect(0, 0, 256, 96);
      ctx.fillStyle = '#fff4d6'; ctx.font = 'bold 26px monospace'; ctx.textAlign = 'center';
      ctx.fillText(text, 128, 57, 240);
      for (let x = 6; x < 256; x += 20) ctx.fillRect(x + (n % 2) * 8, 6, 6, 6);
      tex.needsUpdate = true;
    });
  }

  // Pine forest on the west side, leaving the middle path open
  for (let x = -63; x <= -46; x += 5.5)
    for (let z = -38; z <= 60; z += 6) {
      if (Math.abs(z) < 5) continue;
      const jx = x + Math.sin(z * 7) * 1.5, s = 1.4 + Math.abs(Math.sin(x * z)) * 0.9;
      add(scene, box, dark, [jx, s * 0.4, z], [s * 0.3, s * 0.8, s * 0.3]);
      for (let i = 0; i < 3; i++)
        add(scene, cone, i === 2 ? white : leaf, [jx, s * (1.1 + i * 0.7), z],
          [s * (1.1 - i * 0.25), s * 1.1, s * (1.1 - i * 0.25)]);
      colliders.push({ x: jx, z, r: s * 0.6, kind: 'tree' });
    }

  function santa() {
    const g = group(0, 0, 0);
    add(g, box, red, [0, 1, 0], [1, 1.1, 0.7]);
    add(g, box, dark, [0, 0.25, 0], [0.7, 0.5, 0.45]);
    add(g, box, dark, [0, 0.85, 0.37], [1.02, 0.18, 0.02]);
    add(g, ball, skin, [0, 1.85, 0], [0.38, 0.38, 0.38]);
    add(g, ball, white, [0, 1.65, 0.28], [0.35, 0.35, 0.2]);
    add(g, cone, red, [0, 2.4, 0], [0.4, 0.7, 0.4]);
    add(g, ball, white, [0, 2.78, 0], [0.13, 0.13, 0.13]);
    add(g, ball, brown, [-0.65, 1.4, -0.3], [0.5, 0.6, 0.5]);
    return g;
  }

  function reindeer() {
    const g = group(0, 0, 0);
    add(g, box, brown, [0, 1.1, 0], [0.7, 0.7, 1.5]);
    add(g, box, brown, [0, 1.7, 0.85], [0.45, 0.55, 0.65]);
    add(g, ball, basic(0xff3344), [0, 1.65, 1.22], [0.12, 0.12, 0.12]);
    [-1, 1].forEach((s) => {
      add(g, box, dark, [s * 0.22, 2.3, 0.75], [0.08, 0.7, 0.08]);
      add(g, box, dark, [s * 0.38, 2.5, 0.75], [0.3, 0.08, 0.08]);
    });
    g.userData.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) =>
      add(g, box, dark, [sx * 0.25, 0.4, sz * 0.55], [0.18, 0.8, 0.18]));
    return g;
  }

  // Each mover walks or flies an ellipse: [mesh, centre x, centre z, rx, rz, speed, offset, height]
  const movers = [];
  for (let i = 0; i < 3; i++) movers.push([santa(), 0, 0, 7.5, 7.5, 0.18, i * 2.1, 0]);
  movers.push([santa(), 0, -50, 30, 3, 0.15, 1, 0]);
  for (let i = 0; i < 5; i++) movers.push([reindeer(), 54, 6, 7, 20, 0.14, i * 1.25, 0]);
  const sled = santa();
  add(sled, box, red, [0, 0.2, 0], [1.6, 0.6, 2]);
  add(sled, box, gold, [0, -0.2, 0], [1.8, 0.1, 2.4]);
  movers.push([sled, 0, 0, 24, 24, 0.25, 0, 7]);
  for (let i = 1; i <= 2; i++) movers.push([reindeer(), 0, 0, 24, 24, 0.25, i * 0.14, 7]);

  function update(time) {
    movers.forEach(([g, cx, cz, rx, rz, speed, offset, y]) => {
      const a = time * speed + offset;
      g.position.set(cx + Math.cos(a) * rx, y + Math.abs(Math.sin(time * 6 + offset)) * 0.12, cz + Math.sin(a) * rz);
      g.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz);
      g.userData.legs?.forEach((leg, i) => (leg.rotation.x = Math.sin(time * 8 + (i % 3 ? 3 : 0)) * 0.5));
    });
    star.rotation.y = time;
    if (Math.floor(time) !== frame) paint((frame = Math.floor(time)));
  }

  const areaAt = ({ x, z }) =>
    z < -70 ? 'New York District' : z < -42 ? 'Jingle Square' : x < -43 ? 'Whispering Pines' : x > 41 && z < -18 ? 'Ski Resort' : x > 43 ? 'Reindeer Meadow'
      : Math.hypot(x, z) < 10 ? 'Great Tree Plaza' : 'Snowfall Village';

  return { update, areaAt };
}
