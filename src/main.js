import * as THREE from 'three';
import { PLAYER, TALK_RANGE, VILLAGERS } from './config.js';
import { buildVillage } from './village.js';
import { createPerson, createInput, movePlayer, animatePerson } from './player.js';
import { buildScenery } from './scenery.js';
import { createCamera } from './camera.js';
import { openGame } from './games/screen.js';
import { snowball } from './games/snowball.js';
import { quiz } from './games/quiz.js';
import { toggleMute } from './audio.js';
import { buildCity } from './city.js';
import { buildPalace } from './palace.js';
import { buildHorizon } from './horizon.js';
import { buildSki } from './ski.js';
import { createQuests } from './quests.js';
import { mergeStatic } from './optimize.js';
import * as ui from './ui.js';

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x5a356f);
scene.fog = new THREE.Fog(0x6d3a6e, 60, 160);
const { camera, view, follow, toWorld } = createCamera(renderer.domElement);

const village = buildVillage(scene);
const scenery = buildScenery(scene, village);
const city = buildCity(scene, village);
const palace = buildPalace(scene, village);
const ski = buildSki(scene, village);
const horizon = buildHorizon(scene);
let area = '';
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

const GAMES = [snowball, quiz];   // game i belongs to villager i
const won = new Set();   // districts lit
let open = null;    // villager currently talking
let paused = true;
const quests = createQuests(scene, village);
const nearby = () => villagers.find((v) => v.mesh.position.distanceTo(player.position) < TALK_RANGE);
let shown = '';
function refresh() {
  // Circles show presents found during a quest, otherwise districts lit
  const { text, found } = quests.goal(player.position);
  const lit = found ?? won.size;
  const key = text + lit;
  if (key !== shown) ui.setProgress((shown = key, text), lit, villagers.length);
}

function relight(i) {
  if (won.has(i)) return;
  won.add(i);
  quests.celebrate(i);
  village.districts[i].color.set(0xffd36b);
  refresh();
  if (won.size < villagers.length) return ui.toast('A district lights up!');
  village.treeLights.color.set(0xff5d6c);
  ui.toast('The great tree shines. Merry Christmas!');
}

// Games open only from the main menu
function play(i) {
  paused = true;
  ui.$('menu').hidden = true;
  openGame({ ...GAMES[i], onWin: () => relight(i), onExit: () => setPaused(true) });
}

function closeDialogue() {
  const i = villagers.indexOf(open);
  open = null;
  ui.hideDialogue();
  if (i >= 0 && quests.advance(i)) relight(i);
}

function talk() {
  if (paused || helping()) return;
  if (open) return closeDialogue();
  open = nearby() ?? null;
  if (!open) ui.toast('Walk closer to a villager. Follow the gold arrow.');
  if (open) ui.showDialogue(open.name, quests.lineFor(villagers.indexOf(open)));
}

const helping = () => !ui.$('help').hidden;
function showHelp(value) {
  ui.$('help').hidden = !value;
  if (value) ui.$('helpclose').focus();
  else document.activeElement.blur();
}

function setPaused(value) {
  paused = value;
  ui.$('menu').hidden = !value;
  ui.$('play').textContent = 'Explore Village';
  if (value) ui.$('play').focus();
  else ui.$('play').blur();
}

addEventListener('keydown', (e) => {
  if (e.repeat || !ui.$('arcade').hidden) return;
  if (helping()) {
    if (e.code === 'Escape' || e.code === 'KeyH') showHelp(false);
    return;
  }
  if (e.code === 'KeyH') showHelp(true);
  if (e.code === 'KeyE') talk();
  if (e.code === 'Escape') setPaused(!paused);
});
ui.$('how').addEventListener('click', () => showHelp(true));
ui.$('helpbtn').addEventListener('click', () => showHelp(true));
ui.$('helpclose').addEventListener('click', () => showHelp(false));
ui.$('talk').addEventListener('click', talk);
ui.$('next').addEventListener('click', closeDialogue);
ui.$('play').addEventListener('click', () => setPaused(false));
ui.$('snow').addEventListener('click', () => play(0));
ui.$('quiz').addEventListener('click', () => play(1));
ui.$('mute').addEventListener('click', (e) => (e.target.textContent = `Sound: ${toggleMute() ? 'off' : 'on'}`));
ui.$('travel').addEventListener('change', (e) => {
  const [x, z] = e.target.value.split(',').map(Number);
  if (e.target.value) player.position.set(x, 0, z);
  e.target.value = '';
  e.target.blur();
});
ui.$('pause').addEventListener('click', () => setPaused(true));

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
refresh();

// Solid, lit meshes cast and receive shadows
scene.traverse((o) => {
  if (o.material?.isMeshStandardMaterial) o.castShadow = o.receiveShadow = true;
});
marker.userData.dynamic = true;
mergeStatic(scene);
const readInput = createInput();
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const dir = toWorld(readInput());
  const lift = palace.update(paused ? 0 : dt, player.position);
  view.indoor = lift.inside;
  horizon.update(player.position);
  const walking = !lift.riding && !open && !paused && !helping() && Math.hypot(dir.x, dir.z) > 0.1;
  if (walking) movePlayer(player, dir, dt, village.colliders);
  ski.update(clock.elapsedTime);
  const slope = ski.heightAt(player.position.x, player.position.z);
  if (slope && !walking && !paused) movePlayer(player, { x: -1, z: 0 }, dt * 1.3, village.colliders);
  player.position.y = lift.height + ski.heightAt(player.position.x, player.position.z) + (walking ? Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.08 : 0);
  animatePerson(player, clock.elapsedTime, walking);
  villagers.forEach(({ mesh }) => {
    animatePerson(mesh, clock.elapsedTime, false);
    const d = mesh.position;
    mesh.rotation.y = Math.atan2(player.position.x - d.x, player.position.z - d.z);
  });
  village.update(dt);
  scenery.update(clock.elapsedTime);
  city.update(clock.elapsedTime, player.position);
  const here = scenery.areaAt(player.position);
  if (!paused && here !== area) ui.toast((area = here));
  if (won.size === villagers.length && !paused) view.yaw += dt * 0.25;   // finale circle
  follow(player.position, dt, village.colliders);
  village.light(player.position);
  quests.update(paused ? 0 : dt, clock.elapsedTime, player.position);
  refresh();
  const { pos } = quests.goal(player.position);
  marker.visible = Boolean(pos);
  if (pos) {
    marker.position.set(pos.x, 3.4 + Math.sin(clock.elapsedTime * 4) * 0.25, pos.z);
    marker.rotation.y += dt * 2;
  }
  const near = !open && !paused && nearby();
  ui.$('talk').classList.toggle('near', Boolean(near));
  ui.$('talk').textContent = near ? `Talk to ${near.name} (E)` : 'Talk (E)';
  ui.setGuide(player.position, near || open ? null : pos, view.yaw);
  ui.drawMinimap(village.colliders, player.position, pos);
  renderer.render(scene, camera);
});
