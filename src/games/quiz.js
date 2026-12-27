import { beep } from '../audio.js';

// [question, correct answer, three wrong answers]
const QUESTIONS = [
  ['On which date is Christmas Day in the Gregorian calendar?', '25 December', '24 December', '31 December', '6 December'],
  ['Who wrote A Christmas Carol?', 'Charles Dickens', 'Mark Twain', 'Jane Austen', 'Roald Dahl'],
  ['How many reindeer pull the sleigh in the 1823 poem A Visit from St. Nicholas?', 'Eight', 'Seven', 'Nine', 'Twelve'],
  ['Which country is credited with starting the modern Christmas tree tradition?', 'Germany', 'Canada', 'Brazil', 'Japan'],
  ['In The Twelve Days of Christmas, what arrives on the fifth day?', 'Gold rings', 'French hens', 'Swans', 'Drummers'],
  ['On which date is Boxing Day?', '26 December', '24 December', '1 January', '27 December'],
  ['Which plant do people traditionally kiss under?', 'Mistletoe', 'Holly', 'Ivy', 'Poinsettia'],
];

export const quiz = {
  title: "Santa's Quiz",
  help: '7 questions, 15 seconds each. Get 5 right to win.',
  start(stage, finish) {
    let index = 0, score = 0, left = 15, timer, pause;
    function ask() {
      const [question, ...answers] = QUESTIONS[index];
      stage.innerHTML = `<div class="hud"><span>Score ${score}</span><span>Question ${index + 1} of 7</span><span id="secs">15</span></div>
        <div class="bar">${'<i></i>'.repeat(15)}</div><h3>${question}</h3><div class="answers"></div>`;
      const buttons = [...answers].sort(() => Math.random() - 0.5).map((text) => {
        const b = document.createElement('button');
        b.className = 'btn answer';
        b.textContent = text;
        b.onclick = () => answer(text === answers[0], b);
        stage.querySelector('.answers').append(b);
        return b;
      });
      function answer(right, chosen) {
        clearInterval(timer);
        buttons.forEach((b) => {
          b.disabled = true;
          if (b.textContent === answers[0]) b.classList.add('right');
        });
        if (right) score++;
        else chosen?.classList.add('wrong');
        beep(right ? 760 : 160, 0.25);
        pause = setTimeout(() => (++index < 7 ? ask() : finish(score >= 5, `You got ${score} of 7.`)), 1100);
      }
      left = 15;
      timer = setInterval(() => {
        left--;
        stage.querySelector('#secs').textContent = left;
        stage.querySelectorAll('.bar i')[left].className = 'off';
        if (!left) answer(false);
      }, 1000);
    }
    ask();
    return () => { clearInterval(timer); clearTimeout(pause); };
  },
};
