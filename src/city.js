// New York inspired district: towers, taxis and live world clocks
import * as THREE from 'three';

const CITIES = [['New York', 'America/New_York'], ['London', 'Europe/London'], ['Delhi', 'Asia/Kolkata'],
  ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney']];
const clocks = CITIES.map(([name, timeZone]) => [name,
  new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit' })]);

function windowTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 256);
  for (let y = 6; y < 250; y += 12)
    for (let x = 6; x < 60; x += 14) {
      g.fillStyle = Math.random() < 0.6 ? '#ffd98a' : '#1a2350';
      g.fillRect(x, y, 8, 7);
    }
  return new THREE.CanvasTexture(c);
}

export function buildCity(scene, village) {
  const { add, box, lambert, colliders } = village;
  add(scene, box, lambert(0xb9c4e0), [0, -0.5, -130], [150, 1, 110]);
  const road = lambert(0x3a4160);
  add(scene, box, road, [0, 0.03, -127], [9, 0.05, 108]);
  [-104, -140].forEach((z) => add(scene, box, road, [0, 0.04, z], [134, 0.05, 8]));

  // All towers share one instanced mesh, which keeps draw calls low
  const lots = [];
  [-57, -46, -35, -24, -13, 13, 24, 35, 46, 57].forEach((x) =>
    [-80, -92, -116, -128, -152, -164, -176].forEach((z) => {
      if (Math.abs(x) > 24 || (z !== -116 && z !== -128)) lots.push([x, z]);
    }));
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ emissive: 0xffffff, emissiveMap: windowTexture(), emissiveIntensity: 0.9 }),
    lots.length);
  const m = new THREE.Object3D(), color = new THREE.Color();
  lots.forEach(([x, z], i) => {
    const h = 12 + ((i * 37) % 29);
    m.position.set(x, h / 2, z);
    m.scale.set(8, h, 8);
    m.updateMatrix();
    towers.setMatrixAt(i, m.matrix);
    towers.setColorAt(i, color.setHex([0x6b78b0, 0x8a6f9e, 0x5f8f9e, 0x9a7b6b][i % 4]));
    colliders.push({ x, z, r: 4.6, kind: 'house', tall: true });
  });
  scene.add(towers);

  // Ledges, set-back crowns, shop awnings, water tanks and antennas
  const stone = lambert(0xd8d2c4), steel = lambert(0x3b4266), wood = lambert(0x8a5a3b);
  const awnings = [0xd93b4a, 0x1f8f5a, 0x2867c7].map(lambert);
  const tank = new THREE.CylinderGeometry(1, 1, 1, 12);
  lots.forEach(([x, z], i) => {
    const h = 12 + ((i * 37) % 29);
    [3.2, h * 0.6, h].forEach((y) => add(scene, box, stone, [x, y, z], [8.6, 0.35, 8.6]));
    add(scene, box, steel, [x, h + 1.4, z], [5, 2.6, 5]);
    add(scene, box, awnings[i % 3], [x, 2.4, z + 4.4], [6, 0.3, 1.2]);
    add(scene, box, village.districts[2], [x, 1.1, z + 4.05], [5, 1.8, 0.1]);
    if (i % 2) add(scene, tank, wood, [x + 1, h + 3.6, z], [1.2, 1.8, 1.2]);
    else add(scene, box, steel, [x, h + 5.2, z], [0.2, 5, 0.2]);
  });

  // Yellow taxis: half drive the avenue, half the cross streets
  const yellow = lambert(0xffc21a), dark = lambert(0x222233);
  const taxis = Array.from({ length: 14 }, (_, i) => {
    const g = new THREE.Group();
    add(g, box, yellow, [0, 0.7, 0], [1.5, 0.7, 3]);
    add(g, box, dark, [0, 1.3, -0.2], [1.3, 0.6, 1.5]);
    add(g, box, yellow, [0, 1.65, -0.2], [1.35, 0.12, 1.4]);
    [-0.75, 0.75].forEach((x) => [-1, 1].forEach((z) => add(g, box, dark, [x, 0.35, z], [0.25, 0.7, 0.7])));
    scene.add(g);
    return g;
  });

  // Overhead clock board at the city entrance
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 320;
  const ctx = canvas.getContext('2d'), tex = new THREE.CanvasTexture(canvas);
  add(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex }), [0, 12, -81], [11, 7, 1]);
  const hud = document.getElementById('clocks');
  let second = -1;

  function update(time, player) {
    taxis.forEach((g, i) => {
      const dir = i % 4 < 2 ? 1 : -1, t = (time * (8 + (i % 3)) + i * 23) % 106;
      g.position.set(dir * (t * 1.25 - 66), 0, (i % 2 ? -140 : -104) + dir * 2);
      g.rotation.y = (dir * Math.PI) / 2;
    });
    hud.hidden = player.z > -60;
    const now = Math.floor(Date.now() / 1000);
    if (now === second) return;
    second = now;
    const lines = clocks.map(([name, format]) => `${name}  ${format.format(new Date())}`);
    hud.textContent = lines.join('\n');
    ctx.fillStyle = '#121c45'; ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#ffd34d'; ctx.font = 'bold 36px serif'; ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line, 256, 55 + i * 58));
    tex.needsUpdate = true;
  }
  return { update };
}
