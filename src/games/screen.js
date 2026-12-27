// Shared full-screen card: instructions, game body, win and lose
import { beep } from '../audio.js';

const root = document.getElementById('arcade');

export function openGame({ title, help, start, onWin, onExit }) {
  let stop = () => {};
  const show = (html, action) => {
    root.innerHTML = `<div class="card">${html}<button class="btn" data-go></button>
      <button class="btn" data-exit>Back</button></div>`;
    const go = root.querySelector('[data-go]');
    go.hidden = !action;
    if (action) { go.textContent = action; go.onclick = play; go.focus(); }
    root.querySelector('[data-exit]').onclick = () => { stop(); root.hidden = true; onExit(); };
  };
  const finish = (won, detail) => {
    stop();
    beep(won ? 880 : 180, 0.6);
    if (won) onWin();
    show(`<h2>${won ? 'You win!' : 'So close!'}</h2><p>${detail}</p>`, won ? 'Play again' : 'Retry');
  };
  function play() {
    show('<div id="stage"></div>');
    stop = start(root.querySelector('#stage'), finish);
  }
  root.hidden = false;
  show(`<h2>${title}</h2><p>${help}</p>`, 'Start');
}
