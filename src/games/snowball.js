// Slingshot game: 3 levels, wind, air drag, bonus stars and snow bursts
import { beep } from '../audio.js';

const START = { x: 80, y: 290 };
const LANTERN = { x: 560, y: 190 };
const GRAVITY = 420, DRAG = 0.15, MAX_SPEED = 750;

const loadBest = () => { try { return Number(localStorage.getItem('snowBest')) || 0; } catch { return 0; } };
const saveBest = (v) => { try { localStorage.setItem('snowBest', v); } catch { /* storage blocked */ } };

export const snowball = {
  title: 'Snowball Shot',
  help: 'Drag back anywhere on the picture and let go to throw. Hit the lantern 3 times in 5 throws. Clear 3 levels, watch the wind, and grab stars for bonus points.',
  start(stage, finish) {
    stage.innerHTML = '<p id="count"></p><canvas width="640" height="360"></canvas>';
    const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
    let level = 1, score = 0, throws, hits, streak = 0, wind, star;
    let ball = null, drag = null, aim = null, trail = [], burst = [];
    let last = performance.now(), frame;

    function newLevel() {
      throws = hits = 0;
      wind = level === 1 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (level - 1) * 55;
      placeStar();
    }
    const placeStar = () => (star = { x: 200 + Math.random() * 260, y: 60 + Math.random() * 90 });
    const circle = (x, y, r, color) => {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    };
    const point = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.x) * 640) / r.width, y: ((e.clientY - r.y) * 360) / r.height };
    };
    canvas.onpointerdown = (e) => { if (!ball) { drag = point(e); canvas.setPointerCapture(e.pointerId); } };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const p = point(e), vx = (drag.x - p.x) * 5, vy = (drag.y - p.y) * 5;
      const k = Math.min(1, MAX_SPEED / (Math.hypot(vx, vy) || 1));
      aim = { vx: vx * k, vy: vy * k };
    };
    canvas.onpointerup = () => {
      if (aim && Math.hypot(aim.vx, aim.vy) > 100) {
        ball = { ...START, ...aim };
        trail = []; throws++; beep(320);
      }
      drag = aim = null;
    };

    function step(b, dt, push) {
      b.vx += (push - b.vx * DRAG) * dt;
      b.vy += (GRAVITY - b.vy * DRAG) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
    }
    function end(hit) {
      for (let i = 0; i < 24; i++)
        burst.push({ x: ball.x, y: ball.y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220, life: 0.7 });
      ball = null;
      if (hit) { hits++; streak++; score += 100 * streak; beep(990, 0.3); } else { streak = 0; beep(140); }
      if (score > loadBest()) saveBest(score);
      if (hits === 3) {
        if (level === 3) return finish(true, `All levels cleared! Score ${score}.`);
        level++; beep(1200, 0.4); newLevel();
      } else if (hits + 5 - throws < 3) finish(level > 1, `Reached level ${level}. Score ${score}.`);
    }

    function draw(now) {
      frame = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.03);
      last = now;
      const sx = 320 + Math.sin(now / (900 - level * 180)) * (60 + level * 25);
      const sky = ctx.createLinearGradient(0, 0, 0, 325);
      sky.addColorStop(0, '#0b1540'); sky.addColorStop(1, '#3b57b0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 640, 360);
      for (let i = 0; i < 60; i++)
        circle((i * 97 + now * (0.01 + wind / 4000) + 6400) % 640, (i * 53 + now * 0.03) % 325, 1.5, '#ffffffaa');
      ctx.fillStyle = '#eaf2ff'; ctx.fillRect(0, 325, 640, 35);
      ctx.fillStyle = '#5a3a28'; ctx.fillRect(557, 205, 6, 120);
      circle(LANTERN.x, LANTERN.y, 32, '#ffd34d44'); circle(LANTERN.x, LANTERN.y, 18, '#ffd34d');
      const body = [[300, 30], [258, 22], [228, 15]];
      body.forEach(([y, r]) => circle(sx, y, r, '#fff'));
      circle(sx - 5, 225, 2, '#000'); circle(sx + 5, 225, 2, '#000');
      ctx.font = '30px serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd34d'; ctx.fillText('★', star.x, star.y + 10);
      circle(START.x, START.y, 11, '#fff');
      if (aim) {
        const ghost = { ...START, ...aim };
        for (let i = 0; i < 14; i++) { step(ghost, 0.045, 0); circle(ghost.x, ghost.y, 3 - i * 0.15, '#ffd34d'); }
      }
      if (ball) {
        step(ball, dt, wind);
        trail = [...trail, [ball.x, ball.y]].slice(-25);
        trail.forEach(([x, y], i) => circle(x, y, i / 4, '#ffffff66'));
        circle(ball.x, ball.y, 9, '#fff');
        if (star.x && Math.hypot(ball.x - star.x, ball.y - star.y) < 22) { score += 50; beep(1300); placeStar(); }
        if (Math.hypot(ball.x - LANTERN.x, ball.y - LANTERN.y) < 27) end(true);
        else if (ball.y > 325 || ball.x > 660 || ball.x < -20 ||
          body.some(([y, r]) => Math.hypot(ball.x - sx, ball.y - y) < r + 8)) end(false);
      }
      burst = burst.filter((p) => (p.life -= dt) > 0);
      burst.forEach((p) => { p.vy += GRAVITY * dt; p.x += p.vx * dt; p.y += p.vy * dt; circle(p.x, p.y, 3, '#fff'); });
      const arrow = wind ? `${wind > 0 ? '→' : '←'} ${Math.abs(wind)}` : 'calm';
      stage.querySelector('#count').textContent =
        `Level ${level}/3 · Hits ${hits}/3 · Throws ${5 - throws} left · Wind ${arrow} · Score ${score} · Best ${loadBest()}`;
    }
    newLevel();
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  },
};
