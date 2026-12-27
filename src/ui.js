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

// Arrow is rotated to match where the camera is looking
export function setGuide(from, to, yaw) {
  $('guide').hidden = !to;
  if (!to) return;
  const dx = to.x - from.x, dz = to.z - from.z;
  $('arrow').style.transform = `rotate(${Math.atan2(dx, -dz) + yaw}rad)`;
  $('distance').textContent = `${Math.round(Math.hypot(dx, dz))} m`;
}

export function drawMinimap(colliders, player, target) {
  const s = (v, centre) => ((v - centre + WORLD_HALF) / (WORLD_HALF * 2)) * 140;
  const rect = (x, z, w, h, color) => {
    map.fillStyle = color;
    map.fillRect(s(x, player.x) - w / 2, s(z, player.z) - h / 2, w, h);
  };
  const dot = (x, z, r, color) => {
    map.fillStyle = color;
    map.beginPath();
    map.arc(s(x, player.x), s(z, player.z), r, 0, 7);
    map.fill();
  };
  map.setTransform(3, 0, 0, 3, 0, 0);   // 420px canvas shown at 140px stays sharp
  map.fillStyle = '#dbe6ff';
  map.fillRect(0, 0, 140, 140);
  [-22.5, 0, 22.5].forEach((p) => { rect(p, 0, 3, 142, '#8994bd'); rect(0, p, 142, 3, '#8994bd'); });
  rect(0, -127, 6, 114, '#8994bd');
  rect(53, -29, 19, 23, '#9fd4ff');
  colliders.forEach((c) => {
    if (c.kind === 'house') dot(c.x, c.z, 3, '#b35a6a');
    if (c.kind === 'tree') dot(c.x, c.z, 1.5, '#2e8a5c');
  });
  rect(0, -122, 25, 17, '#b3263a');
  dot(0, 0, 5, '#1f8f5a');
  if (target) dot(target.x, target.z, 4, '#f2a81e');
  dot(player.x, player.z, 3.5, '#e11d48');
}
