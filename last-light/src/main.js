import * as THREE from 'three';
import { PIXEL_SCALE, PLAYER, TALK_RANGE, VILLAGERS } from './config.js';
import { buildVillage } from './village.js';
import { createPerson, createInput, movePlayer } from './player.js';
import * as ui from './ui.js';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game') });
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1233);
scene.fog = new THREE.Fog(0x0b1233, 35, 80);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);

const village = buildVillage(scene);
const player = createPerson(village, 0x2f6fd6);
player.position.set(PLAYER.start[0], 0, PLAYER.start[1]);
scene.add(player);

const villagers = VILLAGERS.map((data) => {
  const mesh = createPerson(village, data.color);
  mesh.position.set(data.pos[0], 0, data.pos[1]);
  scene.add(mesh);
  village.colliders.push({ x: data.pos[0], z: data.pos[1], r: 0.6, kind: 'villager' });
  return { ...data, mesh };
});

const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.5),
  new THREE.MeshBasicMaterial({ color: 0xf2c14e }));
scene.add(marker);

let next = 0;   // index of the next villager to visit
let open = false;
let paused = true;
const target = () => villagers[next];
const nearby = () => villagers.find((v) => v.mesh.position.distanceTo(player.position) < TALK_RANGE);
const refresh = () => ui.setProgress(
  target() ? `Find ${target().name}` : 'The village is glowing!', next, villagers.length);

function closeDialogue() {
  open = false;
  ui.hideDialogue();
}

function talk() {
  if (paused) return;
  if (open) return closeDialogue();
  const near = nearby();
  if (!near) return;
  open = true;
  ui.showDialogue(near.name, near.line);
  if (near !== target()) return;
  village.districts[next].color.set(0xffd36b);
  next++;
  refresh();
  if (target()) ui.toast('A district lights up!');
  else {
    village.treeLights.color.set(0xff5d6c);
    ui.toast('The great tree shines. Merry Christmas!');
  }
}

function setPaused(value) {
  paused = value;
  ui.$('menu').hidden = !value;
  ui.$('play').textContent = 'Resume';
  if (value) ui.$('play').focus();
  else ui.$('play').blur();
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'KeyE') talk();
  if (e.code === 'Escape') setPaused(!paused);
});
ui.$('talk').addEventListener('click', talk);
ui.$('next').addEventListener('click', closeDialogue);
ui.$('play').addEventListener('click', () => setPaused(false));
ui.$('pause').addEventListener('click', () => setPaused(true));

function resize() {
  renderer.setSize(Math.ceil(innerWidth / PIXEL_SCALE), Math.ceil(innerHeight / PIXEL_SCALE), false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
refresh();

const readInput = createInput();
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const dir = readInput();
  const walking = !open && !paused && Math.hypot(dir.x, dir.z) > 0.1;
  if (walking) movePlayer(player, dir, dt, village.colliders);
  player.position.y = walking ? Math.abs(Math.sin(clock.elapsedTime * 12)) * 0.15 : 0;
  village.update(dt);
  camera.position.set(player.position.x, 11, player.position.z + 13);
  camera.lookAt(player.position.x, 1, player.position.z - 2);
  marker.visible = Boolean(target());
  if (target()) {
    marker.position.set(target().pos[0], 3.4 + Math.sin(clock.elapsedTime * 4) * 0.25, target().pos[1]);
    marker.rotation.y += dt * 2;
  }
  const near = !open && !paused && nearby();
  ui.$('talk').classList.toggle('near', Boolean(near));
  if (near) ui.$('talk').textContent = `Talk to ${near.name} (E)`;
  ui.setGuide(player.position, near || open ? null : target()?.mesh.position);
  ui.drawMinimap(village.colliders, player.position, target()?.mesh.position);
  renderer.render(scene, camera);
});
