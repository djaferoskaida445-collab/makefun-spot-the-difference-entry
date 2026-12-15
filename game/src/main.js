// Meadow to Starlight — game flow: levels, timer, hearts, hints, score,
// pointer and keyboard input, tiny WebAudio chimes, win / lose overlays.
import { LEVELS, generateLevel, hitDifference, findScore, remainingCount, HINT_COST, MISTAKE_COST } from './logic.js';
import { drawPicture } from './render.js';
import { stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);
const left = $('canvas-left'), right = $('canvas-right');

let audio = null;
function chime(freq, when = 0, dur = 0.16) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audio.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + when + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(audio.currentTime + when); osc.stop(audio.currentTime + when + dur);
  } catch { /* sound is optional */ }
}

const game = {
  levelIndex: 0, seedOffset: 0, score: 0, hearts: 5, secondsLeft: 120,
  level: null, original: [], changed: [], differences: [],
  hint: null, hintUntil: 0, cursor: null, paused: false, over: false,
  message: 'Click a difference on either picture.',

  remaining() { return remainingCount(this.differences); },

  startLevel(index, seedOffset = this.seedOffset) {
    this.levelIndex = index; this.seedOffset = seedOffset;
    const gen = generateLevel(index, seedOffset);
    this.level = gen.level; this.original = gen.original;
    this.changed = gen.changed; this.differences = gen.differences;
    this.hearts = this.level.hearts; this.secondsLeft = this.level.seconds;
    this.hint = null; this.cursor = null; this.paused = false; this.over = false;
    this.message = `Find all ${this.level.differences} differences.`;
    $('overlay').hidden = true;
    this.syncHud();
  },

  newGame() { this.score = 0; this.startLevel(0, Math.floor(Math.random() * 100000)); },

  findDifference(diff, { silent = false } = {}) {
    diff.found = true;
    const gained = findScore(this.levelIndex, this.secondsLeft);
    this.score += gained;
    this.message = this.remaining() === 0
      ? 'That was the last one!'
      : `Found it! +${gained} · ${this.remaining()} remaining.`;
    if (!silent) { chime(880); chime(1318, 0.09); }
    if (this.remaining() === 0 && !this.paused) this.levelComplete();
    this.syncHud();
  },

  levelComplete() {
    this.over = true;
    const bonus = this.secondsLeft * 5;
    this.score += bonus;
    const last = this.levelIndex === LEVELS.length - 1;
    $('overlay-title').textContent = last ? 'You finished every scene!' : 'Level complete!';
    $('overlay-text').textContent =
      `${this.level.name} cleared with ${this.secondsLeft}s to spare (+${bonus} time bonus). Score: ${this.score}.`;
    $('btn-overlay').textContent = last ? 'Play again' : 'Next level';
    $('overlay').hidden = false;
    chime(659); chime(880, 0.12); chime(1174, 0.24, 0.3);
    this.syncHud();
  },

  levelFailed(reason) {
    this.over = true;
    $('overlay-title').textContent = 'Out of luck this time';
    $('overlay-text').textContent =
      `${reason} ${this.remaining()} difference${this.remaining() === 1 ? '' : 's'} remained in ${this.level.name}. Your score of ${this.score} is kept.`;
    $('btn-overlay').textContent = 'Retry level';
    $('overlay').hidden = false;
    chime(330, 0, 0.25); chime(220, 0.16, 0.35);
  },

  guess(x, y) {
    if (this.over || this.paused) return;
    const hit = hitDifference(this.differences, x, y);
    if (hit) { this.hint = null; this.findDifference(hit); return; }
    this.hearts -= 1;
    this.score = Math.max(0, this.score - MISTAKE_COST);
    this.message = `Not a difference. −${MISTAKE_COST} pts, ${this.hearts} heart${this.hearts === 1 ? '' : 's'} left.`;
    chime(196, 0, 0.2);
    if (this.hearts <= 0) this.levelFailed('No hearts left.');
    this.syncHud();
  },

  useHint() {
    if (this.over || this.paused) return;
    const unfound = this.differences.filter((d) => !d.found);
    if (!unfound.length) return;
    this.hint = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintUntil = performance.now() + 2500;
    this.score = Math.max(0, this.score - HINT_COST);
    this.message = `Hint rings one of the ${this.remaining()} remaining (−${HINT_COST} pts).`;
    chime(1046, 0, 0.12);
    this.syncHud();
  },

  tickSecond() {
    if (this.over || this.paused) return;
    this.secondsLeft -= 1;
    if (this.secondsLeft <= 0) { this.secondsLeft = 0; this.levelFailed('Time ran out.'); }
    this.syncHud();
  },

  syncHud() {
    $('hud-level').textContent = `${this.levelIndex + 1} / ${LEVELS.length}`;
    $('hud-remaining').textContent = String(this.remaining());
    $('hud-found').textContent = `${this.differences.length - this.remaining()} / ${this.differences.length}`;
    $('hud-time').textContent = `${Math.floor(this.secondsLeft / 60)}:${String(this.secondsLeft % 60).padStart(2, '0')}`;
    $('hud-score').textContent = String(this.score);
    $('hud-hearts').textContent = '♥'.repeat(Math.max(0, this.hearts)) || '—';
    $('scene-name').textContent = `Level ${this.levelIndex + 1} · ${this.level.name}`;
    $('message').textContent = this.message;
  },

  draw(now) {
    const marks = this.differences.filter((d) => d.found);
    const hint = this.hint && now < this.hintUntil ? this.hint : null;
    drawPicture(left.getContext('2d'), this.level, this.original, marks, hint, this.cursor, now);
    drawPicture(right.getContext('2d'), this.level, this.changed, marks, hint, this.cursor, now);
  },
};

function canvasPos(event, canvas) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) / r.width, y: (event.clientY - r.top) / r.height };
}
for (const canvas of [left, right]) {
  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPos(event, canvas);
    game.guess(p.x, p.y);
  });
  canvas.addEventListener('keydown', (event) => {
    game.cursor = game.cursor || { x: 0.5, y: 0.5 };
    const step = event.shiftKey ? 0.01 : 0.035;
    if (event.key === 'ArrowLeft') game.cursor.x = Math.max(0, game.cursor.x - step);
    else if (event.key === 'ArrowRight') game.cursor.x = Math.min(1, game.cursor.x + step);
    else if (event.key === 'ArrowUp') game.cursor.y = Math.max(0, game.cursor.y - step);
    else if (event.key === 'ArrowDown') game.cursor.y = Math.min(1, game.cursor.y + step);
    else if (event.key === 'Enter' || event.key === ' ') game.guess(game.cursor.x, game.cursor.y);
    else return;
    event.preventDefault();
  });
}
$('btn-hint').addEventListener('click', () => game.useHint());
$('btn-restart').addEventListener('click', () => game.startLevel(game.levelIndex, game.seedOffset + 1));
$('btn-new').addEventListener('click', () => game.newGame());
$('btn-overlay').addEventListener('click', () => {
  if (game.remaining() === 0 && game.levelIndex < LEVELS.length - 1) game.startLevel(game.levelIndex + 1);
  else if (game.remaining() === 0) game.newGame();
  else game.startLevel(game.levelIndex, game.seedOffset + 1);
});

game.startLevel(0, 0);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, game);
setInterval(() => game.tickSecond(), 1000);
(function frame(now) { game.draw(now || 0); requestAnimationFrame(frame); })(0);
