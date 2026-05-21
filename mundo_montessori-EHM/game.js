/* ═══════════════════════════════════════════════════════════════════════
   🌱 MUNDO MONTESSORI — game.js
   Lógica principal: STATE, puntuación, tabs, feedback, 4 actividades,
   sonidos generados con Web Audio API (sin archivos externos).
═══════════════════════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════════════════════
   STATE
═══════════════════════════════════════════════════════════════════════ */
const STATE = {
  score: 0,
  activeTab: 'colors',
  draggedBall: null,
};

const TABS_META = {
  colors:  { label: '🎨 Colores' },
  count:   { label: '🔢 Contar' },
  letters: { label: '🔤 Letras' },
  shapes:  { label: '🔷 Formas' },
};

/* ═══════════════════════════════════════════════════════════════════════
   AUDIO — Web Audio API, sin archivos externos
═══════════════════════════════════════════════════════════════════════ */
let _audioCtx = null;

function getAudioCtx() {
  if (!_audioCtx) {
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return _audioCtx;
}

function playNote(freq, startTime, duration, type = 'sine', volume = 0.28) {
  const ctx = getAudioCtx();
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playSound(type) {
  try {
    const ctx = getAudioCtx();
    const t   = ctx.currentTime;

    if (type === 'correct') {
      // Arpegio ascendente: Do-Mi-Sol (C5-E5-G5)
      playNote(523.25, t,        0.3);
      playNote(659.25, t + 0.13, 0.3);
      playNote(783.99, t + 0.26, 0.45);
    } else if (type === 'wrong') {
      // Descenso breve con timbre más áspero
      playNote(329.63, t,        0.15, 'sawtooth', 0.2);
      playNote(220.00, t + 0.13, 0.35, 'sawtooth', 0.15);
    } else if (type === 'celebrate') {
      // Fanfarria: Do-Mi-Sol-Do (octava)
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        playNote(freq, t + i * 0.13, 0.5, 'sine', 0.28);
      });
      // Acorde final
      [523.25, 659.25, 783.99].forEach(freq => {
        playNote(freq, t + 0.65, 0.7, 'sine', 0.18);
      });
    }
  } catch (_) {
    // Silencio si Web Audio no está disponible
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   SCORE SYSTEM
═══════════════════════════════════════════════════════════════════════ */
function addScore(n = 1) {
  STATE.score += n;
  updateScoreUI();
}

function updateScoreUI() {
  const el    = document.getElementById('score-display');
  const bar   = document.getElementById('stars-bar');
  const filled = Math.min(STATE.score, 5);
  const empty  = 5 - filled;
  bar.textContent = '⭐'.repeat(filled) + '☆'.repeat(empty);
  el.textContent  = `⭐ ${STATE.score}`;
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 600);
}

/* ═══════════════════════════════════════════════════════════════════════
   TAB SWITCHING
═══════════════════════════════════════════════════════════════════════ */
function switchTab(tab) {
  STATE.activeTab = tab;
  document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`panel-${tab}`).classList.add('active');
  document.querySelector(`.tab-btn[data-tab="${tab}"]`).classList.add('active');
  document.getElementById('footer-activity').textContent = TABS_META[tab].label;
}

/* ═══════════════════════════════════════════════════════════════════════
   FEEDBACK OVERLAY
═══════════════════════════════════════════════════════════════════════ */
const CORRECT_MSGS = [
  ['🥳', '¡Excelente!'],
  ['🌟', '¡Muy bien!'],
  ['🎉', '¡Correcto!'],
  ['🦋', '¡Fantástico!'],
  ['🌈', '¡Genial!'],
  ['🏆', '¡Perfecto!'],
];

const WRONG_MSGS = [
  ['🤔', '¡Inténtalo!'],
  ['💪', '¡Casi!'],
  ['🌱', '¡Sigue!'],
  ['👀', '¡Mira bien!'],
];

let feedbackTimeout = null;

function showFeedback(correct, callback) {
  const overlay = document.getElementById('feedback-overlay');
  const box     = document.getElementById('feedback-box');
  const emojiEl = document.getElementById('feedback-emoji');
  const msgEl   = document.getElementById('feedback-msg');

  clearTimeout(feedbackTimeout);

  const pool = correct ? CORRECT_MSGS : WRONG_MSGS;
  const [emoji, msg] = pool[Math.floor(Math.random() * pool.length)];

  emojiEl.textContent = emoji;
  msgEl.textContent   = msg;
  box.className = `feedback-box ${correct ? 'correct-fb' : 'wrong-fb'}`;
  overlay.classList.add('show');

  feedbackTimeout = setTimeout(() => {
    overlay.classList.remove('show');
    if (callback) callback();
  }, 1300);
}

/* ═══════════════════════════════════════════════════════════════════════
   UTILS
═══════════════════════════════════════════════════════════════════════ */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ═══════════════════════════════════════════════════════════════════════
   PANEL 1 — COLORES (Drag & Drop)
═══════════════════════════════════════════════════════════════════════ */
const COLOR_DATA = [
  { id: 'red',    color: '#E05252', emoji: '🍎', label: 'Rojo' },
  { id: 'blue',   color: '#5B9BD5', emoji: '🫐', label: 'Azul' },
  { id: 'green',  color: '#4A7C59', emoji: '🥦', label: 'Verde' },
  { id: 'yellow', color: '#F2C94C', emoji: '🌻', label: 'Amarillo' },
];

function buildColorGame() {
  const panel           = document.getElementById('panel-colors');
  const shuffledBalls   = shuffle(COLOR_DATA);
  const shuffledBaskets = shuffle(COLOR_DATA);
  window._colorCorrect  = 0;

  panel.innerHTML = `
    <h2 class="panel-heading">🎨 Arrastra cada bolita a su cesta</h2>
    <div class="colors-area">
      <div class="balls-tray" id="balls-tray">
        ${shuffledBalls.map(c => `
          <div class="color-ball"
               id="ball-${c.id}"
               data-color="${c.id}"
               style="background:${c.color}"
               draggable="true"
               ondragstart="onDragStart(event)"
               ondragend="onDragEnd(event)">
            ${c.emoji}
          </div>
        `).join('')}
      </div>
      <div class="baskets-row">
        ${shuffledBaskets.map(c => `
          <div class="basket"
               id="basket-${c.id}"
               data-accept="${c.id}"
               style="border-color:${c.color}; color:${c.color}"
               ondragover="onDragOver(event)"
               ondragleave="onDragLeave(event)"
               ondrop="onDrop(event)">
            <span style="font-size:1.8rem">${c.emoji}</span>
            <span class="basket-label">${c.label}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function onDragStart(e) {
  STATE.draggedBall = e.target.dataset.color;
  e.target.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function onDragEnd(e) {
  e.target.classList.remove('dragging');
}

function onDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  const basket = e.currentTarget;
  basket.classList.remove('drag-over');
  const accepts = basket.dataset.accept;
  const dragged = STATE.draggedBall;

  if (dragged === accepts) {
    const ball = document.getElementById(`ball-${dragged}`);
    ball.style.display = 'none';
    basket.classList.add('correct');
    basket.ondragover = basket.ondrop = basket.ondragleave = null;
    window._colorCorrect = (window._colorCorrect || 0) + 1;
    addScore(1);
    playSound('correct');

    if (window._colorCorrect === COLOR_DATA.length) {
      playSound('celebrate');
      setTimeout(() => {
        const area = document.querySelector('.colors-area');
        if (area) {
          area.innerHTML = `<div class="colors-celebrate">🎉 ¡Completaste todos los colores! ¡Eres increíble! 🌈</div>`;
        }
      }, 400);
      setTimeout(() => buildColorGame(), 3500);
    }
  } else {
    basket.classList.add('shake');
    playSound('wrong');
    setTimeout(() => basket.classList.remove('shake'), 400);
  }

  STATE.draggedBall = null;
}

/* ═══════════════════════════════════════════════════════════════════════
   PANEL 2 — CONTAR OBJETOS
═══════════════════════════════════════════════════════════════════════ */
const COUNT_SETS = [
  { emoji: '🍎', count: 3 },
  { emoji: '🐛', count: 5 },
  { emoji: '🌟', count: 2 },
  { emoji: '🐝', count: 4 },
  { emoji: '🦋', count: 1 },
  { emoji: '🌸', count: 6 },
  { emoji: '🍄', count: 3 },
  { emoji: '🐸', count: 5 },
  { emoji: '🌺', count: 2 },
  { emoji: '🦊', count: 4 },
];

function buildCountGame() {
  const panel   = document.getElementById('panel-count');
  const set     = COUNT_SETS[Math.floor(Math.random() * COUNT_SETS.length)];
  const correct = set.count;

  const wrongPool = [1,2,3,4,5,6].filter(n => n !== correct);
  const wrongOpts = shuffle(wrongPool).slice(0, 3);
  const allOpts   = shuffle([correct, ...wrongOpts]);

  panel.innerHTML = `
    <h2 class="panel-heading">🔢 ¿Cuántos hay?</h2>
    <div class="count-area">
      <div class="emoji-display">
        ${Array(correct).fill(`<span class="emoji-item">${set.emoji}</span>`).join('')}
      </div>
      <div class="count-options">
        ${allOpts.map(n => `
          <button class="count-btn" onclick="checkCount(this, ${n}, ${correct})">${n}</button>
        `).join('')}
      </div>
    </div>
  `;
}

function checkCount(btn, chosen, correct) {
  const allBtns = document.querySelectorAll('.count-btn');
  allBtns.forEach(b => b.disabled = true);

  if (chosen === correct) {
    btn.classList.add('pop');
    addScore(1);
    playSound('correct');
    showFeedback(true, () => setTimeout(() => buildCountGame(), 300));
  } else {
    btn.classList.add('shake-btn');
    playSound('wrong');
    showFeedback(false, null);
    setTimeout(() => {
      btn.classList.remove('shake-btn');
      allBtns.forEach(b => b.disabled = false);
    }, 900);
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   PANEL 3 — LETRAS (Sonido + Imagen)
═══════════════════════════════════════════════════════════════════════ */
const LETTER_DATA = [
  { letter: 'A', word: 'Avión',    emoji: '✈️' },
  { letter: 'B', word: 'Barco',    emoji: '⛵' },
  { letter: 'C', word: 'Casa',     emoji: '🏠' },
  { letter: 'D', word: 'Delfín',   emoji: '🐬' },
  { letter: 'E', word: 'Elefante', emoji: '🐘' },
  { letter: 'F', word: 'Flor',     emoji: '🌺' },
  { letter: 'G', word: 'Gato',     emoji: '🐱' },
  { letter: 'H', word: 'Hormiga',  emoji: '🐜' },
  { letter: 'I', word: 'Iglú',     emoji: '🏔️' },
  { letter: 'J', word: 'Jirafa',   emoji: '🦒' },
  { letter: 'L', word: 'Luna',     emoji: '🌙' },
  { letter: 'M', word: 'Mariposa', emoji: '🦋' },
  { letter: 'N', word: 'Naranja',  emoji: '🍊' },
  { letter: 'P', word: 'Perro',    emoji: '🐶' },
  { letter: 'S', word: 'Sol',      emoji: '☀️' },
  { letter: 'T', word: 'Tortuga',  emoji: '🐢' },
];

function buildLettersGame() {
  const panel   = document.getElementById('panel-letters');
  const idx     = Math.floor(Math.random() * LETTER_DATA.length);
  const current = LETTER_DATA[idx];

  const wrongOpts = shuffle(LETTER_DATA.filter((_, i) => i !== idx)).slice(0, 3);
  const allOpts   = shuffle([current, ...wrongOpts]);

  panel.innerHTML = `
    <h2 class="panel-heading">🔤 ¿Cuál es la primera letra?</h2>
    <div class="letters-area">
      <div class="letter-card">
        <span class="letter-big">${current.letter}</span>
        <span class="letter-emoji">${current.emoji}</span>
        <div class="letter-word">
          <span class="highlight">${current.letter}</span>${current.word.slice(1).toUpperCase()}
        </div>
      </div>
      <div class="letter-options">
        ${allOpts.map(o => `
          <button class="letter-btn" onclick="checkLetter(this, '${o.letter}', '${current.letter}')">${o.letter}</button>
        `).join('')}
      </div>
    </div>
  `;
}

function checkLetter(btn, chosen, correct) {
  const allBtns = document.querySelectorAll('.letter-btn');
  allBtns.forEach(b => b.disabled = true);

  if (chosen === correct) {
    btn.classList.add('pop');
    addScore(1);
    playSound('correct');
    showFeedback(true, () => setTimeout(() => buildLettersGame(), 300));
  } else {
    btn.classList.add('shake-btn');
    playSound('wrong');
    showFeedback(false, null);
    setTimeout(() => {
      btn.classList.remove('shake-btn');
      allBtns.forEach(b => b.disabled = false);
    }, 900);
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   PANEL 4 — FORMAS GEOMÉTRICAS
   SVG inline para el objetivo (permite color dinámico).
   <img> a assets/img/shapes/ para la cuadrícula (sprites externos).
═══════════════════════════════════════════════════════════════════════ */
const SHAPE_DATA = [
  {
    id: 'circulo',
    name: 'Círculo',
    img: 'assets/img/shapes/circulo.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="42" fill="currentColor"/></svg>`,
  },
  {
    id: 'cuadrado',
    name: 'Cuadrado',
    img: 'assets/img/shapes/cuadrado.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="8" y="8" width="84" height="84" rx="6" fill="currentColor"/></svg>`,
  },
  {
    id: 'triangulo',
    name: 'Triángulo',
    img: 'assets/img/shapes/triangulo.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="50,6 94,94 6,94" fill="currentColor"/></svg>`,
  },
  {
    id: 'rectangulo',
    name: 'Rectángulo',
    img: 'assets/img/shapes/rectangulo.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="5" y="22" width="90" height="56" rx="5" fill="currentColor"/></svg>`,
  },
  {
    id: 'rombo',
    name: 'Rombo',
    img: 'assets/img/shapes/rombo.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="50,4 96,50 50,96 4,50" fill="currentColor"/></svg>`,
  },
  {
    id: 'estrella',
    name: 'Estrella',
    img: 'assets/img/shapes/estrella.svg',
    svg: `<svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="50,4 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill="currentColor"/></svg>`,
  },
];

const SHAPE_COLORS = ['#E05252','#5B9BD5','#4A7C59','#F2C94C','#E07B39','#9B59B6'];

function buildShapesGame() {
  const panel       = document.getElementById('panel-shapes');
  const targetIdx   = Math.floor(Math.random() * SHAPE_DATA.length);
  const target      = SHAPE_DATA[targetIdx];
  const targetColor = SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
  const gridShapes  = shuffle([...SHAPE_DATA]);

  panel.innerHTML = `
    <h2 class="panel-heading">🔷 Encuentra la forma</h2>
    <div class="shapes-area">
      <div class="shape-target-box">
        <span class="shape-target-label">¿Cuál es esta forma?</span>
        <div class="shape-target-svg" style="width:100px;height:100px;color:${targetColor}">
          ${target.svg}
        </div>
      </div>
      <div class="shapes-grid">
        ${gridShapes.map(s => `
          <div class="shape-card" onclick="checkShape(this, '${s.id}', '${target.id}')">
            <img src="${s.img}" alt="${s.name}" class="shape-img">
            <span class="shape-name">${s.name}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function checkShape(card, chosen, correct) {
  const allCards = document.querySelectorAll('.shape-card');
  allCards.forEach(c => c.setAttribute('disabled', true));

  if (chosen === correct) {
    card.classList.add('pop');
    addScore(1);
    playSound('correct');
    showFeedback(true, () => setTimeout(() => buildShapesGame(), 300));
  } else {
    card.classList.add('shake-card');
    playSound('wrong');
    showFeedback(false, null);
    setTimeout(() => {
      card.classList.remove('shake-card');
      allCards.forEach(c => c.removeAttribute('disabled'));
    }, 900);
  }
}

/* ═══════════════════════════════════════════════════════════════════════
   RESET
═══════════════════════════════════════════════════════════════════════ */
function resetGame() {
  STATE.score = 0;
  document.getElementById('score-display').textContent = '⭐ 0';
  document.getElementById('stars-bar').textContent     = '☆☆☆☆☆';
  buildAllGames();
}

/* ═══════════════════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════════════════ */
function buildAllGames() {
  buildColorGame();
  buildCountGame();
  buildLettersGame();
  buildShapesGame();
}

buildAllGames();
