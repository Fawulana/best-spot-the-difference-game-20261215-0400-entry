// main.js — boots The Twin Conservatories, owns the game state and the
// frame loop, and wires mouse + keyboard into the hunt. Rendering lives
// in scene.js (the pictures) and hud.js (everything around them);
// difference logic lives in differences.js, sound in audio.js.

import { LEVELS, levelAt } from './levels.js';
import { chooseDifferences, hitTest, remainingCount } from './differences.js';
import { drawPanel } from './scene.js';
import {
  PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_Y, VIEW_H, VIEW_W,
  drawBackdrop, drawBottomBar, drawCentreDivider, drawCrosshair,
  drawEffects, drawFoundMarkers, drawGameOver, drawHintPulse,
  drawHowToScreen, drawLevelComplete, drawPauseScreen, drawTimerBar,
  drawTitleScreen, drawTopBar, drawVictory, layoutButtons,
} from './hud.js';
import { makeRng } from './rng.js';
import {
  isMuted, playClick, playFind, playGameOver, playHint, playLevelClear,
  playTick, playWrong, setMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const shotSeed = Number(params.get('seed') || 20261215);

const state = {
  screen: 'title',
  levelIndex: 0,
  differences: [],
  timeLeft: 0,
  score: 0,
  scoreAtLevelStart: 0,
  combo: 0,
  bestStreak: 0,
  wrongClicks: 0,
  hintsLeft: 0,
  hintCooldown: 0,
  hintTarget: null,
  hintUntil: 0,
  message: '',
  particles: [],
  wrongMarks: [],
  floaters: [],
  keyboardMode: false,
  crosshair: { side: 0, x: 290, y: 290 },
  muted: false,
  shakeUntil: 0,
  timePenaltyFlash: 0,
  lastTimeBonus: 0,
  lastTickSecond: -1,
  attempt: 0,
  baseSeed: shotMode ? shotSeed : (Date.now() % 100000000),
};

let hoverId = null;
let clockStart = performance.now();
let lastFrame = performance.now();
const SHOT_TIME = 2.4;

function nowSeconds() {
  return shotMode ? SHOT_TIME : (performance.now() - clockStart) / 1000;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function startLevel(index, keepScore) {
  const level = levelAt(index);
  state.levelIndex = index;
  state.attempt += 1;
  const seed = state.baseSeed + index * 100003 + state.attempt * 7919;
  state.differences = chooseDifferences(level.differences, seed);
  state.timeLeft = level.seconds;
  state.hintsLeft = level.hints;
  state.hintCooldown = 0;
  state.hintTarget = null;
  state.combo = 0;
  state.particles = [];
  state.wrongMarks = [];
  state.floaters = [];
  state.message = level.tagline;
  state.lastTickSecond = -1;
  if (!keepScore) {
    state.score = 0;
    state.bestStreak = 0;
    state.wrongClicks = 0;
  }
  state.scoreAtLevelStart = state.score;
  state.screen = 'playing';
  announce(`${level.name}. ${level.differences} differences to find.`);
}

function burst(x, y, t) {
  const rng = makeRng(Math.floor(x * 31 + y * 17 + t * 1000));
  const tones = ['#ffd166', '#7fe3d0', '#ffffff', '#e88ac0'];
  for (let i = 0; i < 22; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 40 + rng() * 130;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      born: t, life: 0.7 + rng() * 0.6, size: 3 + rng() * 9,
      tone: tones[i % tones.length], star: i % 3 === 0,
    });
  }
}

function markAt(panelX, panelY, side, canvasX, canvasY) {
  const level = levelAt(state.levelIndex);
  const t = nowSeconds();
  const hit = hitTest(state.differences, panelX, panelY, level.clickRadius);
  if (hit) {
    hit.found = true;
    hit.foundAt = t;
    state.combo += 1;
    state.bestStreak = Math.max(state.bestStreak, state.combo);
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    state.message = `Found: ${hit.label}!`;
    state.floaters.push({ x: canvasX, y: canvasY - 14, text: `+${points}`, born: t, tone: '#ffd166' });
    burst(PANEL_LEFT_X + hit.x, PANEL_Y + hit.y, t);
    burst(PANEL_RIGHT_X + hit.x, PANEL_Y + hit.y, t);
    playFind(state.combo);
    const remain = remainingCount(state.differences);
    announce(remain === 0 ? 'All differences found.' : `Found one. ${remain} remain.`);
    if (remain === 0) completeLevel();
  } else {
    state.combo = 0;
    state.wrongClicks += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.timePenaltyFlash = 1;
    state.shakeUntil = t + 0.32;
    state.message = 'Nothing differs there — 5 seconds lost.';
    state.wrongMarks.push({ x: canvasX, y: canvasY, born: t });
    playWrong();
    announce(`Wrong spot. ${remainingCount(state.differences)} differences remain.`);
    if (state.timeLeft <= 0) endByTimeout();
  }
}

function completeLevel() {
  state.lastTimeBonus = Math.ceil(state.timeLeft) * 5;
  state.score += state.lastTimeBonus;
  state.screen = 'levelComplete';
  playLevelClear();
}

function endByTimeout() {
  state.screen = 'gameOver';
  playGameOver();
  announce('Time is up.');
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0 || state.hintCooldown > 0) return;
  const unfound = state.differences.filter((d) => !d.found);
  if (unfound.length === 0) return;
  const rng = makeRng(state.baseSeed + state.score * 13 + unfound.length * 101);
  const target = unfound[Math.floor(rng() * unfound.length)];
  // Pulse the neighbourhood, offset from the exact spot.
  const angle = rng() * Math.PI * 2;
  state.hintTarget = {
    x: Math.max(50, Math.min(530, target.x + Math.cos(angle) * 46)),
    y: Math.max(50, Math.min(530, target.y + Math.sin(angle) * 46)),
  };
  state.hintUntil = nowSeconds() + 3.2;
  state.hintsLeft -= 1;
  state.hintCooldown = 8;
  state.score = Math.max(0, state.score - 30);
  state.message = 'The hint pulses near one unfound difference (−30 pts).';
  playHint();
}

function handleButton(id) {
  playClick();
  if (id === 'play') startLevel(0, false);
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)), false);
  else if (id === 'howto') state.screen = 'howto';
  else if (id === 'back') state.screen = 'title';
  else if (id === 'hint') useHint();
  else if (id === 'pause') state.screen = state.screen === 'paused' ? 'playing' : 'paused';
  else if (id === 'resume-big') state.screen = 'playing';
  else if (id === 'restart' || id === 'retry') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  } else if (id === 'next') startLevel(state.levelIndex + 1, true);
  else if (id === 'victory') state.screen = 'victory';
  else if (id === 'play-again') startLevel(0, false);
  else if (id === 'menu' || id === 'menu-big') {
    state.screen = 'title';
    setupBackdropLevel(0);
  } else if (id === 'sound') {
    state.muted = !state.muted;
    setMuted(state.muted);
  }
}

// A quiet level behind the title/help screens so the glasshouses show.
function setupBackdropLevel(index) {
  const level = levelAt(index);
  state.levelIndex = index;
  state.differences = chooseDifferences(level.differences, shotSeed + index * 100003);
  state.timeLeft = level.seconds;
  state.hintsLeft = level.hints;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPoint(event);
  const button = layoutButtons(state).find((b) =>
    p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  hoverId = button ? button.id : null;
  canvas.style.cursor = button && !button.disabled ? 'pointer' : 'crosshair';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const p = canvasPoint(event);
  const button = layoutButtons(state).find((b) =>
    p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) {
    if (!button.disabled) handleButton(button.id);
    return;
  }
  if (state.screen !== 'playing') return;
  state.keyboardMode = false;
  for (const [side, ox] of [[0, PANEL_LEFT_X], [1, PANEL_RIGHT_X]]) {
    if (p.x >= ox && p.x <= ox + 580 && p.y >= PANEL_Y && p.y <= PANEL_Y + 580) {
      markAt(p.x - ox, p.y - PANEL_Y, side, p.x, p.y);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab', ' '].includes(key)) {
    event.preventDefault();
  }
  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    return;
  }
  if (key === 'r' && (state.screen === 'playing' || state.screen === 'paused' || state.screen === 'gameOver')) {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
    return;
  }
  if (key === 'enter' || key === ' ') {
    if (state.screen === 'title' || state.screen === 'howto') { startLevel(0, false); return; }
    if (state.screen === 'levelComplete') {
      handleButton(state.levelIndex >= LEVELS.length - 1 ? 'victory' : 'next');
      return;
    }
    if (state.screen === 'gameOver') { handleButton('retry'); return; }
    if (state.screen === 'victory') { handleButton('play-again'); return; }
    if (state.screen === 'playing' && state.keyboardMode) {
      const ox = state.crosshair.side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
      markAt(state.crosshair.x, state.crosshair.y, state.crosshair.side,
        ox + state.crosshair.x, PANEL_Y + state.crosshair.y);
    }
    return;
  }
  if (state.screen !== 'playing') return;
  const step = event.shiftKey ? 42 : 18;
  if (key === 'tab') {
    state.keyboardMode = true;
    state.crosshair.side = state.crosshair.side === 0 ? 1 : 0;
  } else if (key === 'arrowleft') { state.keyboardMode = true; state.crosshair.x -= step; }
  else if (key === 'arrowright') { state.keyboardMode = true; state.crosshair.x += step; }
  else if (key === 'arrowup') { state.keyboardMode = true; state.crosshair.y -= step; }
  else if (key === 'arrowdown') { state.keyboardMode = true; state.crosshair.y += step; }
  state.crosshair.x = Math.max(8, Math.min(572, state.crosshair.x));
  state.crosshair.y = Math.max(8, Math.min(572, state.crosshair.y));
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function update(dt) {
  if (shotMode) return;
  state.hintCooldown = Math.max(0, state.hintCooldown - dt);
  state.timePenaltyFlash = Math.max(0, state.timePenaltyFlash - dt * 1.4);
  if (state.screen === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endByTimeout();
    }
  }
  const t = nowSeconds();
  state.particles = state.particles.filter((p) => t - p.born <= p.life);
  state.wrongMarks = state.wrongMarks.filter((m) => t - m.born <= 0.85);
  state.floaters = state.floaters.filter((f) => t - f.born <= 1.35);
}

function render() {
  const level = levelAt(state.levelIndex);
  const pal = level.palette;
  const t = nowSeconds();
  drawBackdrop(ctx, pal);
  drawTopBar(ctx, state, level);
  drawTimerBar(ctx, state, level, t);
  ctx.save();
  if (t < state.shakeUntil) {
    const k = (state.shakeUntil - t) / 0.32;
    ctx.translate(Math.sin(t * 90) * 7 * k, Math.cos(t * 110) * 4 * k);
  }
  drawPanel(ctx, PANEL_LEFT_X, PANEL_Y, pal, state.differences, 0, t);
  drawPanel(ctx, PANEL_RIGHT_X, PANEL_Y, pal, state.differences, 1, t);
  ctx.restore();
  drawCentreDivider(ctx, t);
  drawFoundMarkers(ctx, state, t);
  drawHintPulse(ctx, state, t);
  drawEffects(ctx, state, t);
  drawCrosshair(ctx, state, t);
  if (state.screen === 'playing' || state.screen === 'paused') {
    drawBottomBar(ctx, state, hoverId);
  }
  if (state.screen === 'title') drawTitleScreen(ctx, state, hoverId, t);
  else if (state.screen === 'howto') drawHowToScreen(ctx, state, hoverId);
  else if (state.screen === 'paused') drawPauseScreen(ctx, state, hoverId);
  else if (state.screen === 'levelComplete') drawLevelComplete(ctx, state, level, hoverId, t);
  else if (state.screen === 'gameOver') drawGameOver(ctx, state, level, hoverId);
  else if (state.screen === 'victory') drawVictory(ctx, state, hoverId, t);
}

function frame() {
  const now = performance.now();
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// Deterministic screenshot setups: real game states, frozen mid-hunt.
function setupShot() {
  const preFind = (count) => {
    state.differences.slice(0, count).forEach((d, i) => {
      d.found = true;
      d.foundAt = SHOT_TIME - 1.2 - i * 0.3;
    });
  };
  if (shotMode === 'cover') {
    startLevel(2, false);
    preFind(4);
    state.score = 1250;
    state.combo = 3;
    state.bestStreak = 4;
    state.timeLeft = 84;
    state.hintsLeft = 2;
    const last = state.differences[3];
    state.message = `Found: ${last.label}!`; 
    burst(PANEL_LEFT_X + last.x, PANEL_Y + last.y, SHOT_TIME - 0.18);
    burst(PANEL_RIGHT_X + last.x, PANEL_Y + last.y, SHOT_TIME - 0.18);
    state.floaters.push({ x: PANEL_RIGHT_X + last.x, y: PANEL_Y + last.y - 30, text: '+175', born: SHOT_TIME - 0.25, tone: '#ffd166' });
  } else if (shotMode === 'play') {
    startLevel(3, false);
    preFind(5);
    state.score = 2380;
    state.combo = 2;
    state.bestStreak = 5;
    state.timeLeft = 41;
    state.hintsLeft = 3;
    const target = state.differences.find((d) => !d.found && d.y > 170 && d.y < 470)
      || state.differences.find((d) => !d.found);
    state.hintTarget = { x: Math.min(520, target.x + 42), y: Math.max(60, target.y - 30) };
    state.hintUntil = SHOT_TIME + 10;
    state.message = 'Hint pulses near one still hiding.';
  } else if (shotMode === 'title') {
    setupBackdropLevel(1);
    state.screen = 'title';
  } else if (shotMode === 'win') {
    startLevel(3, false);
    preFind(state.differences.length);
    state.score = 4125;
    state.bestStreak = 7;
    state.wrongClicks = 3;
    state.timeLeft = 63;
    state.screen = 'victory';
  } else {
    setupBackdropLevel(0);
    state.screen = 'title';
  }
}

setupShot();
state.muted = isMuted();
window.__twinConservatories = state;
requestAnimationFrame(frame);
