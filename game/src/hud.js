// hud.js — everything around the two pictures: the counter of how many
// differences remain, timer bar, score, found markers, hint pulse,
// buttons, and the title / help / pause / clear / over screens.
// layoutButtons() is the single source of button geometry; main.js
// hit-tests clicks against the same list this file draws.

import { circle, ellipse, label, leaf, line, roundedRect, sparkleStar } from './paint.js';
import { foundCount, remainingCount } from './differences.js';
import { LEVELS } from './levels.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 146;
export const PANEL_LEFT_X = 30;
export const PANEL_RIGHT_X = 670;

const INK = '#f3e9d2';
const GOLD = '#ffd98a';
const PANEL_BG = '#17352b';

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function layoutButtons(state) {
  const buttons = [];
  if (state.screen === 'title') {
    buttons.push({ id: 'play', x: 490, y: 470, w: 300, h: 64, label: '▶  Start the hunt' });
    buttons.push({ id: 'howto', x: 490, y: 548, w: 300, h: 52, label: 'How to play' });
    LEVELS.forEach((level, i) => {
      buttons.push({
        id: `level-${i}`, x: 340 + i * 158, y: 636, w: 146, h: 58,
        label: `${i + 1}. ${level.shortName.split(' ')[0]} · ${level.differences}◆`,
        small: true,
      });
    });
  } else if (state.screen === 'howto') {
    buttons.push({ id: 'back', x: 490, y: 648, w: 300, h: 56, label: 'Back' });
    buttons.push({ id: 'play', x: 490, y: 576, w: 300, h: 56, label: '▶  Start the hunt' });
  } else if (state.screen === 'playing' || state.screen === 'paused') {
    buttons.push({
      id: 'hint', x: 30, y: 742, w: 210, h: 46,
      label: state.hintsLeft > 0 ? `✦ Hint (${state.hintsLeft} left)` : '✦ No hints left',
      disabled: state.hintsLeft <= 0 || state.hintCooldown > 0 || state.screen !== 'playing',
    });
    buttons.push({ id: 'pause', x: 254, y: 742, w: 140, h: 46, label: state.screen === 'paused' ? '▶ Resume' : '❚❚ Pause' });
    buttons.push({ id: 'restart', x: 408, y: 742, w: 150, h: 46, label: '↻ Restart' });
    buttons.push({ id: 'menu', x: 572, y: 742, w: 130, h: 46, label: '⌂ Menu' });
    buttons.push({ id: 'sound', x: 1120, y: 742, w: 130, h: 46, label: state.muted ? '♪ Sound off' : '♪ Sound on' });
    if (state.screen === 'paused') {
      buttons.push({ id: 'resume-big', x: 490, y: 420, w: 300, h: 60, label: '▶  Resume' });
      buttons.push({ id: 'menu-big', x: 490, y: 496, w: 300, h: 52, label: 'Back to menu' });
    }
  } else if (state.screen === 'levelComplete') {
    const last = state.levelIndex >= LEVELS.length - 1;
    buttons.push({ id: last ? 'victory' : 'next', x: 470, y: 520, w: 340, h: 64, label: last ? '✦  See your garden' : '▶  Next conservatory' });
    buttons.push({ id: 'menu', x: 520, y: 600, w: 240, h: 50, label: 'Back to menu' });
  } else if (state.screen === 'gameOver') {
    buttons.push({ id: 'retry', x: 470, y: 520, w: 340, h: 64, label: '↻  Try this visit again' });
    buttons.push({ id: 'menu', x: 520, y: 600, w: 240, h: 50, label: 'Back to menu' });
  } else if (state.screen === 'victory') {
    buttons.push({ id: 'play-again', x: 470, y: 492, w: 340, h: 60, label: '▶  Hunt again' });
    buttons.push({ id: 'menu', x: 520, y: 564, w: 240, h: 48, label: 'Back to menu' });
  }
  return buttons;
}

function drawButton(ctx, button, hoverId) {
  const hovered = hoverId === button.id && !button.disabled;
  roundedRect(ctx, button.x, button.y, button.w, button.h, 14);
  ctx.fillStyle = button.disabled ? 'rgba(70,90,80,0.55)' : hovered ? '#2e6b52' : '#22473a';
  ctx.fill();
  ctx.strokeStyle = button.disabled ? 'rgba(200,200,180,0.25)' : GOLD;
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  label(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1,
    button.small ? '700 16px Georgia, serif' : '700 21px Georgia, serif',
    button.disabled ? 'rgba(230,225,205,0.5)' : INK);
}

export function drawBackdrop(ctx, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#1d3d33');
  grad.addColorStop(1, '#0d211b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint fern silhouettes in the corners
  ctx.globalAlpha = 0.16;
  for (const [x, dir] of [[-10, 1], [1290, -1]]) {
    for (let i = 0; i < 7; i++) {
      leaf(ctx, x, 800, 190 - i * 14, dir > 0 ? -1.15 + i * 0.16 : Math.PI + 1.15 - i * 0.16,
        22, pal.leafMid);
    }
  }
  ctx.globalAlpha = 1;
}

// The top bar: game name, level, the big remaining counter, score.
export function drawTopBar(ctx, state, level) {
  const remain = remainingCount(state.differences);
  const found = foundCount(state.differences);
  label(ctx, 'THE TWIN CONSERVATORIES', 34, 34, '700 25px Georgia, serif', INK, 'left');
  label(ctx, level.name, 34, 66, 'italic 600 19px Georgia, serif', GOLD, 'left');
  label(ctx, 'Two glasshouses, almost alike. Click every difference.',
    34, 94, '15px Georgia, serif', 'rgba(243,233,210,0.75)', 'left');

  // centre counter pill — the number the whole game turns on
  const pillW = 430;
  const pillX = (VIEW_W - pillW) / 2;
  roundedRect(ctx, pillX, 16, pillW, 84, 20);
  ctx.fillStyle = PANEL_BG;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const headline = remain === 0
    ? 'All differences found!'
    : `${remain} difference${remain === 1 ? '' : 's'} remain`;
  label(ctx, headline, VIEW_W / 2, 46, '700 36px Georgia, serif', remain <= 2 && remain > 0 ? '#ffb35c' : INK);
  // found pips
  const total = state.differences.length;
  const pipGap = 26;
  const startX = VIEW_W / 2 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipGap;
    if (i < found) {
      circle(ctx, x, 80, 8, '#63d68a');
      label(ctx, '✓', x, 81, '700 11px Georgia, serif', '#123524');
    } else {
      ctx.beginPath();
      ctx.arc(x, 80, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,217,138,0.85)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  label(ctx, `Score ${state.score.toLocaleString('en-US')}`, 1246, 38, '700 27px Georgia, serif', INK, 'right');
  const comboText = state.combo >= 2 ? `Combo ×${state.combo}  ·  streak ${state.bestStreak}` : `Best streak ${state.bestStreak}`;
  label(ctx, comboText, 1246, 68, '600 17px Georgia, serif', state.combo >= 2 ? '#ffb35c' : 'rgba(243,233,210,0.75)', 'right');
  label(ctx, `Hints ${'✦'.repeat(state.hintsLeft)}${'·'.repeat(Math.max(0, level.hints - state.hintsLeft))}`,
    1246, 94, '600 16px Georgia, serif', GOLD, 'right');
}

// Full-width timer bar with visible pressure as it drains.
export function drawTimerBar(ctx, state, level, t) {
  const frac = Math.max(0, Math.min(1, state.timeLeft / level.seconds));
  const urgent = state.timeLeft <= 20 && state.screen === 'playing';
  roundedRect(ctx, 30, 112, VIEW_W - 60, 24, 12);
  ctx.fillStyle = 'rgba(10,25,20,0.75)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (frac > 0) {
    const w = (VIEW_W - 68) * frac;
    roundedRect(ctx, 34, 116, Math.max(16, w), 16, 8);
    const grad = ctx.createLinearGradient(34, 0, VIEW_W - 34, 0);
    if (urgent) {
      grad.addColorStop(0, '#c23b4e');
      grad.addColorStop(1, '#f2813d');
    } else {
      grad.addColorStop(0, '#3f8a58');
      grad.addColorStop(0.6, '#8ac249');
      grad.addColorStop(1, '#ffd166');
    }
    ctx.fillStyle = grad;
    ctx.globalAlpha = urgent ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const clockText = `⏱ ${formatClock(state.timeLeft)}`;
  label(ctx, clockText, VIEW_W / 2 + 1.5, 126.5, '700 17px Georgia, serif', 'rgba(8,25,18,0.85)');
  label(ctx, clockText, VIEW_W / 2, 125, '700 17px Georgia, serif',
    urgent ? '#ffd9d0' : '#f3e9d2');
  if (state.timePenaltyFlash > 0) {
    label(ctx, '−5s', 180, 125, '700 18px Georgia, serif', '#ff9a8a');
  }
}

// Gold rings on both panels for every found difference, with a pop-in.
export function drawFoundMarkers(ctx, state, t) {
  for (const d of state.differences) {
    if (!d.found) continue;
    const age = t - d.foundAt;
    const pop = age < 0.45 ? 1 + 0.55 * Math.sin((age / 0.45) * Math.PI) : 1;
    const r = 34 * pop;
    for (const ox of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
      const x = ox + d.x;
      const y = PANEL_Y + d.y;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(60,35,5,0.55)';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r - 7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      circle(ctx, x + r * 0.72, y - r * 0.72, 11, '#63d68a');
      ctx.beginPath();
      ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2);
      ctx.strokeStyle = '#123524';
      ctx.lineWidth = 2;
      ctx.stroke();
      label(ctx, '✓', x + r * 0.72, y - r * 0.72 + 1, '700 13px Georgia, serif', '#123524');
    }
  }
}

// Sparkle burst particles after a find; wrong-click X marks.
export function drawEffects(ctx, state, t) {
  for (const p of state.particles) {
    const age = t - p.born;
    if (age < 0 || age > p.life) continue;
    const u = age / p.life;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 130 * age * age;
    ctx.globalAlpha = 1 - u;
    if (p.star) {
      label(ctx, '✦', x, y, `${Math.round(p.size)}px Georgia, serif`, p.tone);
    } else {
      circle(ctx, x, y, p.size * (1 - u * 0.6), p.tone);
    }
  }
  ctx.globalAlpha = 1;
  for (const m of state.wrongMarks) {
    const age = t - m.born;
    if (age > 0.8) continue;
    ctx.globalAlpha = 1 - age / 0.8;
    const r = 15 + age * 14;
    line(ctx, m.x - r, m.y - r, m.x + r, m.y + r, '#ff6b5e', 6);
    line(ctx, m.x + r, m.y - r, m.x - r, m.y + r, '#ff6b5e', 6);
    ctx.globalAlpha = 1;
  }
  for (const f of state.floaters) {
    const age = t - f.born;
    if (age > 1.3) continue;
    ctx.globalAlpha = 1 - age / 1.3;
    label(ctx, f.text, f.x, f.y - age * 52, '700 26px Georgia, serif', f.tone);
    ctx.globalAlpha = 1;
  }
}

// A hint pulses a broad region on both panels — never the exact spot.
export function drawHintPulse(ctx, state, t) {
  if (!state.hintTarget || t > state.hintUntil) return;
  const remain = state.hintUntil - t;
  const fade = Math.min(1, remain / 0.6);
  for (const ox of [PANEL_LEFT_X, PANEL_RIGHT_X]) {
    const x = ox + state.hintTarget.x;
    const y = PANEL_Y + state.hintTarget.y;
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.9 + i / 3) % 1;
      ctx.beginPath();
      ctx.arc(x, y, 34 + phase * 84, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(127,227,208,${(0.75 * (1 - phase) * fade).toFixed(3)})`;
      ctx.lineWidth = 4.5;
      ctx.stroke();
    }
    sparkleStar(ctx, x, y - 98, 13 + Math.sin(t * 6) * 3, `rgba(127,227,208,${fade.toFixed(3)})`);
  }
}

export function drawCrosshair(ctx, state, t) {
  if (!state.keyboardMode || state.screen !== 'playing') return;
  const ox = state.crosshair.side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X;
  const x = ox + state.crosshair.x;
  const y = PANEL_Y + state.crosshair.y;
  const r = 26 + Math.sin(t * 5) * 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#7fe3d0';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  line(ctx, x - r - 9, y, x - 8, y, '#7fe3d0', 3);
  line(ctx, x + 8, y, x + r + 9, y, '#7fe3d0', 3);
  line(ctx, x, y - r - 9, x, y - 8, '#7fe3d0', 3);
  line(ctx, x, y + 8, x, y + r + 9, '#7fe3d0', 3);
  circle(ctx, x, y, 3.4, '#7fe3d0');
}

export function drawBottomBar(ctx, state, hoverId) {
  for (const button of layoutButtons(state)) {
    if (button.y >= 730) drawButton(ctx, button, hoverId);
  }
  const message = state.message || 'Click a difference in either picture';
  label(ctx, message, 911, 766, '600 15.5px Georgia, serif', 'rgba(243,233,210,0.92)');
  if (state.hintCooldown > 0 && state.screen === 'playing') {
    label(ctx, `hint recharging ${Math.ceil(state.hintCooldown)}s`, 135, 730, '600 13px Georgia, serif', 'rgba(243,233,210,0.65)');
  }
}

function overlayPanel(ctx, w, h) {
  ctx.fillStyle = 'rgba(8,22,17,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  roundedRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(23,53,43,0.97)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y };
}

export function drawTitleScreen(ctx, state, hoverId, t) {
  ctx.fillStyle = 'rgba(8,22,17,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  label(ctx, 'THE TWIN', VIEW_W / 2, 150, '700 74px Georgia, serif', INK);
  label(ctx, 'CONSERVATORIES', VIEW_W / 2, 226, '700 74px Georgia, serif', GOLD);
  label(ctx, 'A spot-the-difference hunt in two almost-identical glasshouses',
    VIEW_W / 2, 282, 'italic 600 23px Georgia, serif', 'rgba(243,233,210,0.92)');
  // a little magnifier over a leaf, bobbing gently
  const mx = VIEW_W / 2 + Math.sin(t * 1.3) * 14;
  const my = 356 + Math.cos(t * 1.7) * 6;
  leaf(ctx, mx - 26, my + 18, 58, -0.7, 17, '#63b374', 'rgba(20,60,35,0.5)');
  ctx.beginPath();
  ctx.arc(mx, my, 40, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(190,235,255,0.16)';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 7;
  ctx.stroke();
  line(ctx, mx + 30, my + 30, mx + 58, my + 58, '#8a6a3a', 13);
  label(ctx, 'Four visits — dawn, noon, dusk, midnight. More differences, less time, tighter clicks.',
    VIEW_W / 2, 436, '18px Georgia, serif', 'rgba(243,233,210,0.85)');
  for (const button of layoutButtons(state)) drawButton(ctx, button, hoverId);
  label(ctx, 'or jump straight to a visit:', VIEW_W / 2, 622, 'italic 15px Georgia, serif', 'rgba(243,233,210,0.7)');
}

export function drawHowToScreen(ctx, state, hoverId) {
  const { y } = overlayPanel(ctx, 820, 620);
  label(ctx, 'How to play', VIEW_W / 2, y + 58, '700 44px Georgia, serif', GOLD);
  const rows = [
    ['👀  Compare', 'The two glasshouses differ in a handful of small details — a colour, a count, a missing frog.'],
    ['🖱  Click either picture', 'Mark a difference on the left or the right panel; both get a gold ring.'],
    ['⏱  Mind the clock', 'The bar drains while you hunt. A wrong click costs 5 seconds and breaks your combo.'],
    ['✦  Hints behave', 'A hint pulses the neighbourhood of one unfound difference — never the exact spot.'],
    ['⌨  Keyboard hunt', 'Arrow keys move the crosshair, Tab swaps panels, Enter marks. H hint · P pause · R restart.'],
    ['◆  Rising difficulty', 'Dawn hides 5 differences, midnight hides 12 — and each visit is lit differently.'],
  ];
  rows.forEach(([head, body], i) => {
    const ry = y + 118 + i * 62;
    label(ctx, head, VIEW_W / 2 - 372, ry, '700 21px Georgia, serif', INK, 'left');
    label(ctx, body, VIEW_W / 2 - 372, ry + 28, '16.5px Georgia, serif', 'rgba(243,233,210,0.85)', 'left');
  });
  for (const button of layoutButtons(state)) drawButton(ctx, button, hoverId);
}

export function drawPauseScreen(ctx, state, hoverId) {
  overlayPanel(ctx, 560, 360);
  label(ctx, 'Paused', VIEW_W / 2, 330, '700 52px Georgia, serif', GOLD);
  label(ctx, 'The glasshouses wait. The clock is stopped.',
    VIEW_W / 2, 376, 'italic 18px Georgia, serif', 'rgba(243,233,210,0.85)');
  for (const button of layoutButtons(state)) {
    if (button.y < 730) drawButton(ctx, button, hoverId);
  }
}

export function drawLevelComplete(ctx, state, level, hoverId, t) {
  overlayPanel(ctx, 680, 470);
  label(ctx, '✦ Visit complete ✦', VIEW_W / 2, 262, '700 48px Georgia, serif', GOLD);
  label(ctx, `${level.shortName} — every difference found`, VIEW_W / 2, 310,
    'italic 600 21px Georgia, serif', INK);
  const lines = [
    `Time to spare   ${formatClock(state.timeLeft)}   (+${state.lastTimeBonus} pts)`,
    `Best combo streak   ×${state.bestStreak}`,
    `Wrong clicks   ${state.wrongClicks}`,
    `Score   ${state.score.toLocaleString('en-US')}`,
  ];
  lines.forEach((text, i) => {
    label(ctx, text, VIEW_W / 2, 362 + i * 38, '600 22px Georgia, serif', 'rgba(243,233,210,0.92)');
  });
  for (let i = 0; i < 14; i++) {
    const x = 380 + ((i * 173) % 520);
    const y = 200 + ((i * 97 + Math.floor(t * 40)) % 90);
    label(ctx, '✦', x, y, '20px Georgia, serif', i % 2 ? GOLD : '#7fe3d0');
  }
  for (const button of layoutButtons(state)) drawButton(ctx, button, hoverId);
}

export function drawGameOver(ctx, state, level, hoverId) {
  overlayPanel(ctx, 680, 470);
  const remain = remainingCount(state.differences);
  label(ctx, 'The light has gone', VIEW_W / 2, 262, '700 48px Georgia, serif', '#ffb35c');
  label(ctx, `${level.shortName} — time ran out with ${remain} difference${remain === 1 ? '' : 's'} still hiding`,
    VIEW_W / 2, 312, 'italic 600 20px Georgia, serif', INK);
  label(ctx, `You found ${foundCount(state.differences)} of ${state.differences.length}. The rings stay where you left them.`,
    VIEW_W / 2, 356, '18px Georgia, serif', 'rgba(243,233,210,0.88)');
  label(ctx, `Score   ${state.score.toLocaleString('en-US')}      Best streak   ×${state.bestStreak}`,
    VIEW_W / 2, 402, '600 22px Georgia, serif', 'rgba(243,233,210,0.92)');
  label(ctx, 'A fresh visit hides a fresh set of differences.',
    VIEW_W / 2, 448, 'italic 17px Georgia, serif', 'rgba(243,233,210,0.75)');
  for (const button of layoutButtons(state)) drawButton(ctx, button, hoverId);
}

export function drawVictory(ctx, state, hoverId, t) {
  overlayPanel(ctx, 660, 440);
  label(ctx, '✦ Master of the Twin Glasshouses ✦', VIEW_W / 2, 268, '700 37px Georgia, serif', GOLD);
  label(ctx, 'Dawn, noon, dusk and midnight — every last difference found.',
    VIEW_W / 2, 314, 'italic 600 19px Georgia, serif', INK);
  label(ctx, `Final score   ${state.score.toLocaleString('en-US')}`, VIEW_W / 2, 372,
    '700 32px Georgia, serif', INK);
  label(ctx, `Best combo streak ×${state.bestStreak}   ·   Wrong clicks ${state.wrongClicks}`,
    VIEW_W / 2, 416, '600 20px Georgia, serif', 'rgba(243,233,210,0.9)');
  label(ctx, 'All 12 midnight rings are on the pictures behind this card.',
    VIEW_W / 2, 456, 'italic 16px Georgia, serif', 'rgba(243,233,210,0.75)');
  for (let i = 0; i < 16; i++) {
    const x = 340 + ((i * 149) % 600);
    const y = 196 + ((i * 53 + Math.floor(t * 30)) % 44);
    sparkleStar(ctx, x, y, 6 + (i % 3) * 2.5, ['#ffd98a', '#7fe3d0', '#e88ac0'][i % 3]);
  }
  for (const button of layoutButtons(state)) drawButton(ctx, button, hoverId);
}

// Small ornament in the gap between the panels.
export function drawCentreDivider(ctx, t) {
  const x = VIEW_W / 2;
  line(ctx, x, PANEL_Y + 30, x, PANEL_Y + 550, 'rgba(255,217,138,0.35)', 2.5);
  circle(ctx, x, PANEL_Y + 290, 27, PANEL_BG);
  ctx.beginPath();
  ctx.arc(x, PANEL_Y + 290, 27, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  label(ctx, '≠', x, PANEL_Y + 291, '700 30px Georgia, serif', GOLD);
  const bob = Math.sin(t * 2) * 3;
  label(ctx, '◀', x, PANEL_Y + 120 + bob, '20px Georgia, serif', 'rgba(255,217,138,0.8)');
  label(ctx, '▶', x, PANEL_Y + 460 - bob, '20px Georgia, serif', 'rgba(255,217,138,0.8)');
  ellipse(ctx, x, PANEL_Y + 566, 16, 5, 'rgba(0,0,0,0.3)');
}
