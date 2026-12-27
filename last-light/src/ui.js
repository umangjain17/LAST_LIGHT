import { WORLD_HALF } from './config.js';

export const $ = (id) => document.getElementById(id);
const map = $('minimap').getContext('2d');
let typing, fading;

export function setProgress(goal, done, total) {
  $('goal').textContent = goal;
  $('bulbs').innerHTML = Array.from({ length: total },
    (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
}

export function showDialogue(name, line) {
  clearInterval(typing);
  $('speaker').textContent = name;
  $('line').textContent = '';
  $('dialogue').hidden = false;
  let i = 0;
  typing = setInterval(() => {
    $('line').textContent = line.slice(0, ++i);
    if (i >= line.length) clearInterval(typing);
  }, 20);
}

export function hideDialogue() {
  clearInterval(typing);
  $('dialogue').hidden = true;
}

export function toast(text) {
  clearTimeout(fading);
  $('toast').textContent = text;
  $('toast').classList.add('show');
  fading = setTimeout(() => $('toast').classList.remove('show'), 3000);
}

// Arrow angle matches the world, since the camera never rotates
export function setGuide(from, to) {
  $('guide').hidden = !to;
  if (!to) return;
  const dx = to.x - from.x, dz = to.z - from.z;
  $('arrow').style.transform = `rotate(${Math.atan2(dx, -dz)}rad)`;
  $('distance').textContent = `${Math.round(Math.hypot(dx, dz))} m`;
}

export function drawMinimap(colliders, player, target) {
  const s = (v) => ((v + WORLD_HALF) / (WORLD_HALF * 2)) * 140;
  const dot = (x, z, size, color) => {
    map.fillStyle = color;
    map.fillRect(s(x) - size / 2, s(z) - size / 2, size, size);
  };
  map.clearRect(0, 0, 140, 140);
  colliders.forEach((c) => c.kind === 'house' && dot(c.x, c.z, 6, '#8a93b8'));
  dot(0, 0, 9, '#3fa46a');
  if (target) dot(target.x, target.z, 8, '#f2c14e');
  dot(player.x, player.z, 6, '#ff4d5e');
}
