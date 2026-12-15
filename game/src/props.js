// props.js — every mutable detail of the glasshouse, drawn in two
// versions: variant 0 is the object as the left picture shows it,
// variant 1 is the quiet alteration the right picture may hide.
// scene.js places these; differences.js decides which ones flip.

import { circle, ellipse, flowerHead, label, leaf, leafRosette, line, plantPot, roundedRect, softShadow } from './paint.js';

function drawSign(ctx, variant) {
  softShadow(ctx, 290, 92, 104, 8);
  roundedRect(ctx, 192, 36, 196, 52, 10);
  ctx.fillStyle = '#27473a';
  ctx.fill();
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 206, 48, 3, '#d9b96a');
  circle(ctx, 374, 48, 3, '#d9b96a');
  label(ctx, 'THE TWIN FERNERY', 290, 55, '700 17px Georgia, serif', '#f3e5bb');
  label(ctx, variant ? 'No. 8' : 'No. 3', 290, 76, '700 15px Georgia, serif', '#ffd98a');
  leaf(ctx, 214, 74, 22, -0.5, 6, '#63b374');
  leaf(ctx, 366, 74, 22, Math.PI + 0.5, 6, '#63b374');
}

function drawCloud(ctx, variant, pal) {
  if (variant) return; // the small cloud simply is not there
  const tone = pal.orbKind === 'moon' ? 'rgba(190,205,235,0.75)' : 'rgba(255,252,245,0.92)';
  ellipse(ctx, 118, 80, 34, 15, tone);
  ellipse(ctx, 146, 70, 28, 18, tone);
  ellipse(ctx, 168, 82, 26, 13, tone);
}

function drawHangingPot(ctx, variant, pal) {
  line(ctx, 372, 0, 372, 66, 'rgba(40,50,40,0.6)', 2);
  line(ctx, 372, 40, 352, 70, 'rgba(40,50,40,0.6)', 1.6);
  line(ctx, 372, 40, 392, 70, 'rgba(40,50,40,0.6)', 1.6);
  plantPot(ctx, 372, 78, 46, 30, variant ? '#3f7d8c' : '#b45f41', variant ? '#5496a8' : '#c97452');
  leafRosette(ctx, 372, 74, 44, pal, 9, Math.PI * 1.15);
  // trailing vines
  for (const dx of [-20, -8, 10, 22]) {
    ctx.beginPath();
    ctx.moveTo(372 + dx, 84);
    ctx.quadraticCurveTo(372 + dx * 1.3, 112, 372 + dx * 0.9, 132 + Math.abs(dx));
    ctx.strokeStyle = pal.leafMid;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    leaf(ctx, 372 + dx * 1.15, 108, 13, dx < 0 ? 2.6 : 0.5, 5, pal.leafLight);
    leaf(ctx, 372 + dx * 0.9, 130 + Math.abs(dx), 11, dx < 0 ? 2.9 : 0.2, 4.5, pal.leafMid);
  }
}

function drawClock(ctx, variant) {
  circle(ctx, 196, 116, 27, '#f6ecd4');
  ctx.beginPath();
  ctx.arc(196, 116, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 196 + Math.cos(a) * 20, 116 + Math.sin(a) * 20, i % 3 === 0 ? 2.4 : 1.3, '#6b4a2f');
  }
  // ten past ten, or twenty to four — the hands are the trick
  const hourA = variant ? (3.66 / 12) * Math.PI * 2 - Math.PI / 2 : (10.17 / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = variant ? (40 / 60) * Math.PI * 2 - Math.PI / 2 : (10 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 196, 116, 196 + Math.cos(hourA) * 13, 116 + Math.sin(hourA) * 13, '#3c2c1c', 3.6);
  line(ctx, 196, 116, 196 + Math.cos(minA) * 19, 116 + Math.sin(minA) * 19, '#3c2c1c', 2.6);
  circle(ctx, 196, 116, 3.4, '#b45f41');
}

function drawLantern(ctx, x, variant, pal, striped) {
  line(ctx, x, 84, x, 108, 'rgba(40,50,40,0.65)', 2.4);
  const glowTone = striped
    ? (variant ? '#ffb35c' : '#ffc46b')
    : (variant ? '#7fe3d0' : '#ffd98a');
  const halo = ctx.createRadialGradient(x, 140, 4, x, 140, 58);
  halo.addColorStop(0, glowTone + 'cc');
  halo.addColorStop(1, glowTone + '00');
  circle(ctx, x, 140, 58, halo);
  roundedRect(ctx, x - 17, 106, 34, 10, 4);
  ctx.fillStyle = '#33503f';
  ctx.fill();
  ellipse(ctx, x, 141, 24, 31, glowTone);
  ctx.beginPath();
  ctx.ellipse(x, 141, 24, 31, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,60,30,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const ribs = striped && variant ? 2 : 4;
  for (let i = 1; i <= ribs; i++) {
    const t = i / (ribs + 1);
    const y = 141 + (t - 0.5) * 52;
    const w = 24 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 141) / 31, 2)));
    line(ctx, x - w, y, x + w, y, 'rgba(160,90,40,0.65)', 2.6);
  }
  line(ctx, x, 172, x, 184, '#a33b3b', 3);
  circle(ctx, x, 188, 4, '#d9b96a');
  void pal;
}

function drawBanner(ctx, x, variant, side) {
  const dir = side === 0 ? 1 : -1;
  line(ctx, x - 16 * dir, 168, x + 16 * dir, 168, '#6b4a2f', 4);
  ctx.beginPath();
  ctx.moveTo(x - 15, 168);
  ctx.lineTo(x + 15, 168);
  ctx.lineTo(x + 15, 252);
  ctx.lineTo(x, 238);
  ctx.lineTo(x - 15, 252);
  ctx.closePath();
  ctx.fillStyle = side === 0 ? '#8c3f5a' : '#2f6b6e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (side === 0) {
    if (variant) {
      for (const y of [188, 208, 228]) circle(ctx, x, y, 5.5, '#ffd98a');
    } else {
      for (const y of [186, 204, 222]) line(ctx, x - 11, y, x + 11, y, '#ffd98a', 4);
    }
  } else {
    flowerHead(ctx, x, 196, 10, '#ffd98a', '#c65d7b');
    const tassels = variant ? 2 : 4;
    for (let i = 0; i < tassels; i++) {
      const tx = x - 12 + (i * 24) / Math.max(1, tassels - 1 || 1);
      line(ctx, tx, 250, tx, 264, '#d9b96a', 2.6);
      circle(ctx, tx, 267, 3, '#d9b96a');
    }
  }
}

function drawButterfly(ctx, x, y, variant, t, vanish, wingA, wingB) {
  if (vanish && variant) return;
  const flap = 0.55 + 0.45 * Math.sin(t * 7 + x);
  const tone = variant && !vanish ? wingB : wingA;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.2 + x) * 4);
  ctx.rotate(Math.sin(t * 1.7 + x) * 0.25);
  for (const s of [-1, 1]) {
    ellipse(ctx, s * 11 * flap, -7, 13 * flap, 9, tone, s * -0.5);
    ellipse(ctx, s * 9 * flap, 7, 10 * flap, 7.5, tone, s * 0.55);
    circle(ctx, s * 12 * flap, -8, 3, 'rgba(255,255,255,0.75)');
  }
  ellipse(ctx, 0, 0, 3.2, 11, '#3c2c3c');
  circle(ctx, 0, -12, 3.6, '#3c2c3c');
  line(ctx, 0, -14, -7, -22, '#3c2c3c', 1.6);
  line(ctx, 0, -14, 7, -22, '#3c2c3c', 1.6);
  ctx.restore();
}

function drawCageBird(ctx, variant, t) {
  const x = 492;
  line(ctx, x, 150, x, 188, 'rgba(60,50,40,0.7)', 2.4);
  circle(ctx, x, 192, 6, 'none');
  ctx.beginPath();
  ctx.arc(x, 192, 6, 0, Math.PI * 2);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // dome cage
  ctx.beginPath();
  ctx.moveTo(x - 38, 292);
  ctx.lineTo(x - 38, 240);
  ctx.quadraticCurveTo(x - 38, 196, x, 196);
  ctx.quadraticCurveTo(x + 38, 196, x + 38, 240);
  ctx.lineTo(x + 38, 292);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,248,225,0.16)';
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 11, 292);
    ctx.quadraticCurveTo(x + i * 12.5, 232, x + i * 4, 199);
    ctx.strokeStyle = 'rgba(138,106,58,0.75)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  line(ctx, x - 40, 292, x + 40, 292, '#8a6a3a', 5);
  line(ctx, x - 30, 258, x + 30, 258, '#a97c50', 4); // perch
  // the bird, hopping a breath with time
  const bob = Math.sin(t * 3.1) * 1.6;
  const body = variant ? '#e8836b' : '#4a90c2';
  const belly = variant ? '#ffe3c2' : '#dcefff';
  ellipse(ctx, x - 2, 240 + bob, 15, 12, body, -0.25);
  ellipse(ctx, x + 3, 246 + bob, 9, 7.5, belly, -0.25);
  circle(ctx, x + 11, 229 + bob, 9, body);
  ctx.beginPath();
  ctx.moveTo(x + 19, 228 + bob);
  ctx.lineTo(x + 28, 231 + bob);
  ctx.lineTo(x + 19, 234 + bob);
  ctx.closePath();
  ctx.fillStyle = '#e8a33d';
  ctx.fill();
  circle(ctx, x + 13, 227 + bob, 2.1, '#1c2430');
  ellipse(ctx, x - 6, 240 + bob, 10, 6, variant ? '#c65d4b' : '#35648f', -0.6);
  ctx.beginPath();
  ctx.moveTo(x - 15, 246 + bob);
  ctx.lineTo(x - 30, 260 + bob);
  ctx.lineTo(x - 20, 262 + bob);
  ctx.lineTo(x - 10, 252 + bob);
  ctx.closePath();
  ctx.fillStyle = variant ? '#c65d4b' : '#35648f';
  ctx.fill();
  line(ctx, x, 252 + bob, x, 258, '#8a6a3a', 2);
  line(ctx, x + 7, 251 + bob, x + 7, 258, '#8a6a3a', 2);
}

function drawOrchid(ctx, x, baseY, variant, pal) {
  plantPot(ctx, x, baseY - 26, 44, 28, '#7a4a63', '#8f5a76');
  leafRosette(ctx, x, baseY - 28, 40, pal, 6, Math.PI * 0.9);
  ctx.beginPath();
  ctx.moveTo(x, baseY - 30);
  ctx.quadraticCurveTo(x + 6, baseY - 78, x + 22, baseY - 92);
  ctx.strokeStyle = pal.leafDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  const petal = variant ? '#f6f0ff' : '#e88ac0';
  const heart = variant ? '#e88ac0' : '#8c3f7a';
  flowerHead(ctx, x + 24, baseY - 94, 13, petal, heart);
  flowerHead(ctx, x + 10, baseY - 76, 11, petal, heart);
  flowerHead(ctx, x + 30, baseY - 76, 10, petal, heart);
  circle(ctx, x + 38, baseY - 88, 4.5, petal);
}

function drawTeapot(ctx, variant) {
  const x = 140;
  const y = 356;
  softShadow(ctx, x, y + 18, 30, 6);
  const body = variant ? '#3f7d8c' : '#c65d4b';
  const dark = variant ? '#2f5f6b' : '#a34a3a';
  ellipse(ctx, x, y, 27, 21, body);
  ellipse(ctx, x - 8, y - 7, 12, 7, 'rgba(255,255,255,0.35)', -0.4);
  ctx.beginPath(); // spout
  ctx.moveTo(x - 22, y - 4);
  ctx.quadraticCurveTo(x - 40, y - 14, x - 42, y - 24);
  ctx.quadraticCurveTo(x - 30, y - 20, x - 20, y + 6);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();
  ctx.beginPath(); // handle
  ctx.arc(x + 28, y - 2, 13, -1.2, 1.2);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 5;
  ctx.stroke();
  ellipse(ctx, x, y - 20, 12, 5, dark);
  circle(ctx, x, y - 26, 5, '#ffd98a');
  // a curl of steam
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 30);
  ctx.quadraticCurveTo(x - 48, y - 44, x - 40, y - 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawBookRow(ctx, variant) {
  const spines = ['#8c3f5a', '#2f6b6e', '#d9a441', '#4a5d9e', '#7a4a2f', '#3f8a58'];
  let x = 462;
  const widths = [13, 11, 15, 11, 13, 12];
  spines.forEach((tone, i) => {
    const w = widths[i];
    const h = 44 + (i % 3) * 5;
    const fill = variant && i === 2 ? '#5a3f8c' : tone;
    roundedRect(ctx, x, 372 - h, w, h, 2);
    ctx.fillStyle = fill;
    ctx.fill();
    line(ctx, x + 2, 372 - h + 9, x + w - 2, 372 - h + 9, 'rgba(255,240,200,0.8)', 2);
    line(ctx, x + 2, 372 - 9, x + w - 2, 372 - 9, 'rgba(255,240,200,0.55)', 2);
    x += w + 2.5;
  });
  // one book leaning at the end
  ctx.save();
  ctx.translate(x + 8, 372);
  ctx.rotate(0.28);
  roundedRect(ctx, -6, -42, 12, 42, 2);
  ctx.fillStyle = '#a34a3a';
  ctx.fill();
  ctx.restore();
}

function drawJarRow(ctx, variant) {
  const jars = variant ? 3 : 4;
  const tones = ['#e8a33d', '#c65d7b', '#63b374', '#4a90c2'];
  for (let i = 0; i < jars; i++) {
    const x = 408 + i * 27;
    roundedRect(ctx, x - 10, 398, 20, 30, 5);
    ctx.fillStyle = 'rgba(235,245,240,0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,110,100,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    roundedRect(ctx, x - 8, 410, 16, 16, 4);
    ctx.fillStyle = tones[i];
    ctx.fill();
    roundedRect(ctx, x - 11, 392, 22, 8, 3);
    ctx.fillStyle = '#8a6a3a';
    ctx.fill();
  }
}

function drawGnome(ctx, variant, pal) {
  const x = 290;
  softShadow(ctx, x, 392, 30, 7);
  // boots and coat
  ellipse(ctx, x - 11, 388, 10, 6, '#4a3423');
  ellipse(ctx, x + 11, 388, 10, 6, '#4a3423');
  ctx.beginPath();
  ctx.moveTo(x - 20, 388);
  ctx.quadraticCurveTo(x - 24, 348, x, 344);
  ctx.quadraticCurveTo(x + 24, 348, x + 20, 388);
  ctx.closePath();
  ctx.fillStyle = '#2f6b6e';
  ctx.fill();
  line(ctx, x - 19, 372, x + 19, 372, '#6b4a2f', 6);
  roundedRect(ctx, x - 7, 366, 14, 12, 2);
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // beard and face
  ctx.beginPath();
  ctx.moveTo(x - 16, 330);
  ctx.quadraticCurveTo(x, 382, x + 16, 330);
  ctx.quadraticCurveTo(x, 344, x - 16, 330);
  ctx.closePath();
  ctx.fillStyle = '#f2ead8';
  ctx.fill();
  circle(ctx, x, 326, 15, '#f2c49b');
  circle(ctx, x - 6, 324, 2.2, '#2c2430');
  circle(ctx, x + 6, 324, 2.2, '#2c2430');
  circle(ctx, x, 331, 4.6, '#e8a37c');
  ellipse(ctx, x - 12, 331, 5, 3.6, 'rgba(230,130,110,0.55)');
  ellipse(ctx, x + 12, 331, 5, 3.6, 'rgba(230,130,110,0.55)');
  // the tall hat — its colour is the trick
  ctx.beginPath();
  ctx.moveTo(x - 19, 318);
  ctx.quadraticCurveTo(x - 8, 268, x + 14, 252);
  ctx.quadraticCurveTo(x + 6, 292, x + 19, 318);
  ctx.closePath();
  ctx.fillStyle = variant ? '#4a5d9e' : '#c23b4e';
  ctx.fill();
  ellipse(ctx, x, 319, 21, 6, variant ? '#3a4a7d' : '#a32f40');
  // a knitted scarf under the beard, same in both pictures
  ctx.beginPath();
  ctx.arc(x, 342, 17, 0.15, Math.PI - 0.15);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 7;
  ctx.stroke();
  circle(ctx, x + 15, 251, 6, '#ffd98a');
  // arms holding a tiny watering rose
  line(ctx, x - 18, 356, x - 30, 372, '#2f6b6e', 9);
  line(ctx, x + 18, 356, x + 30, 366, '#2f6b6e', 9);
  circle(ctx, x - 31, 373, 5.5, '#f2c49b');
  circle(ctx, x + 31, 367, 5.5, '#f2c49b');
  void pal;
}

function drawBee(ctx, variant, t) {
  if (variant) return;
  const x = 238 + Math.sin(t * 2.6) * 9;
  const y = 398 + Math.cos(t * 3.4) * 6;
  ellipse(ctx, x - 3, y - 9, 9, 5, 'rgba(255,255,255,0.75)', -0.6);
  ellipse(ctx, x + 6, y - 10, 9, 5, 'rgba(255,255,255,0.6)', 0.5);
  ellipse(ctx, x, y, 12, 9, '#f2c33d');
  line(ctx, x - 3, y - 8, x - 3, y + 8, '#3c2c1c', 4.5);
  line(ctx, x + 4, y - 8, x + 4, y + 8, '#3c2c1c', 4.5);
  circle(ctx, x + 11, y - 2, 2, '#3c2c1c');
}

function drawStoolPlant(ctx, variant, pal) {
  const x = 404;
  softShadow(ctx, x, 500, 34, 7);
  roundedRect(ctx, x - 30, 462, 60, 10, 4);
  ctx.fillStyle = '#8a6a4e';
  ctx.fill();
  line(ctx, x - 24, 472, x - 28, 498, '#75573f', 7);
  line(ctx, x + 24, 472, x + 28, 498, '#75573f', 7);
  line(ctx, x - 26, 488, x + 26, 488, '#75573f', 5);
  if (variant) return; // bare stool, plant gone
  plantPot(ctx, x, 436, 40, 27, '#3f7d8c', '#5496a8');
  leafRosette(ctx, x, 432, 42, pal, 8, Math.PI);
  flowerHead(ctx, x - 14, 408, 8, '#e88ac0', '#ffd98a');
  flowerHead(ctx, x + 15, 402, 7, '#f2996b', '#fff3c4');
}

function tulip(ctx, x, y, tone, lean = 0) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean, y - 18, x + lean * 1.6, y - 34);
  ctx.strokeStyle = '#33754e';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  leaf(ctx, x, y - 4, 22, -0.5, 6, '#43a05f');
  leaf(ctx, x, y - 2, 20, Math.PI + 0.6, 6, '#2e6b46');
  const hx = x + lean * 1.6;
  const hy = y - 44;
  ctx.beginPath();
  ctx.moveTo(hx - 9, hy - 8);
  ctx.quadraticCurveTo(hx - 10, hy + 10, hx, hy + 12);
  ctx.quadraticCurveTo(hx + 10, hy + 10, hx + 9, hy - 8);
  ctx.lineTo(hx + 4, hy - 2);
  ctx.lineTo(hx, hy - 10);
  ctx.lineTo(hx - 4, hy - 2);
  ctx.closePath();
  ctx.fillStyle = tone;
  ctx.fill();
  line(ctx, hx, hy - 6, hx, hy + 9, 'rgba(0,0,0,0.18)', 2);
}

function drawTulipsLeft(ctx, variant) {
  const tones = ['#e84a6b', '#f2996b', '#e84a6b', '#ffd166', '#e84a6b', '#f2996b'];
  const spots = [[104, 486], [128, 494], [150, 484], [172, 494], [116, 470], [162, 468]];
  spots.forEach(([x, y], i) => {
    const tone = variant && i === 3 ? '#9b6dd6' : tones[i];
    tulip(ctx, x, y, tone, i % 2 ? 3 : -3);
  });
}

function drawTulipsRight(ctx, variant) {
  const tones = ['#ffd166', '#e88ac0', '#f2996b', '#e88ac0', '#ffd166', '#e84a6b'];
  const spots = [[436, 500], [460, 508], [484, 498], [506, 508], [448, 484], [496, 482]];
  const count = variant ? 5 : 6;
  spots.slice(0, count).forEach(([x, y], i) => tulip(ctx, x, y, tones[i], i % 2 ? -3 : 3));
}

function drawFrog(ctx, variant) {
  if (variant) return;
  const x = 232;
  const y = 462;
  ellipse(ctx, x, y, 17, 12, '#4fae5f');
  ellipse(ctx, x, y + 5, 11, 7, '#cfe8b8');
  circle(ctx, x - 9, y - 11, 6.5, '#4fae5f');
  circle(ctx, x + 9, y - 11, 6.5, '#4fae5f');
  circle(ctx, x - 9, y - 12, 3.4, '#ffffff');
  circle(ctx, x + 9, y - 12, 3.4, '#ffffff');
  circle(ctx, x - 9, y - 12, 1.8, '#1c2430');
  circle(ctx, x + 9, y - 12, 1.8, '#1c2430');
  ctx.beginPath();
  ctx.arc(x, y - 2, 8, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#2e6b46';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ellipse(ctx, x - 16, y + 9, 8, 4.5, '#3f8a58');
  ellipse(ctx, x + 16, y + 9, 8, 4.5, '#3f8a58');
}

function drawKoi(ctx, variant, t) {
  const x = 336 + Math.sin(t * 0.9) * 7;
  const y = 496 + Math.cos(t * 1.3) * 3;
  const body = variant ? '#f6f0e6' : '#f2813d';
  const patch = variant ? '#f2813d' : '#ffffff';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.9) * 0.22);
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.quadraticCurveTo(-34, -11, -40, -13);
  ctx.quadraticCurveTo(-36, 0, -40, 13);
  ctx.quadraticCurveTo(-34, 11, -24, 0);
  ctx.fillStyle = body;
  ctx.fill();
  ellipse(ctx, 0, 0, 27, 11, body);
  ellipse(ctx, -6, -3, 10, 6, patch, 0.3);
  ellipse(ctx, 12, 3, 7, 4.5, patch, -0.3);
  ellipse(ctx, 2, -11, 9, 4.5, body, -0.5);
  circle(ctx, 20, -3, 2.2, '#1c2430');
  ctx.restore();
}

function drawCat(ctx, variant, t) {
  const x = 116;
  const y = 522;
  ellipse(ctx, x, y + 20, 66, 17, '#8c3f5a');
  ellipse(ctx, x, y + 20, 54, 13, '#a34a6b');
  ellipse(ctx, x, y + 20, 40, 9, '#8c3f5a');
  const breathe = Math.sin(t * 1.6) * 1.2;
  // curled body
  ellipse(ctx, x - 6, y + 2 + breathe * 0.4, 44, 24 + breathe, '#e8a37c');
  ellipse(ctx, x - 6, y + 10, 34, 15, '#f2c49b');
  // stripes — the pattern is the trick
  const stripes = variant ? 2 : 5;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 34 + i * 15;
    ctx.beginPath();
    ctx.moveTo(sx, y - 18 + Math.abs(i - 2) * 3);
    ctx.quadraticCurveTo(sx + 4, y - 4, sx, y + 8);
    ctx.strokeStyle = '#c47a4e';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  // tail wrapped round, tip flicking
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 14);
  ctx.quadraticCurveTo(x - 10, y + 30, x + 34, y + 16 + Math.sin(t * 2.4) * 2);
  ctx.strokeStyle = '#e8a37c';
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 20);
  ctx.quadraticCurveTo(x + 30, y + 19, x + 36, y + 15 + Math.sin(t * 2.4) * 2);
  ctx.strokeStyle = '#c47a4e';
  ctx.lineWidth = 11;
  ctx.stroke();
  // head resting on paws
  circle(ctx, x + 34, y - 4, 21, '#eeb287');
  ctx.beginPath();
  ctx.moveTo(x + 20, y - 20);
  ctx.lineTo(x + 24, y - 34);
  ctx.lineTo(x + 34, y - 22);
  ctx.closePath();
  ctx.fillStyle = '#e8a37c';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 38, y - 23);
  ctx.lineTo(x + 48, y - 33);
  ctx.lineTo(x + 52, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 22);
  ctx.lineTo(x + 26, y - 30);
  ctx.lineTo(x + 31, y - 23);
  ctx.closePath();
  ctx.fillStyle = '#e88ac0';
  ctx.fill();
  // closed sleeping eyes
  ctx.beginPath();
  ctx.arc(x + 28, y - 6, 5, 0.15, Math.PI - 0.15);
  ctx.strokeStyle = '#7a4a2f';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 43, y - 6, 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  circle(ctx, x + 36, y + 1, 2.6, '#c65d7b');
  label(ctx, 'z', x + 58, y - 30 + Math.sin(t * 1.6) * 3, '700 17px Georgia, serif', 'rgba(90,70,110,0.75)');
  label(ctx, 'z', x + 70, y - 46 + Math.sin(t * 1.6 + 1) * 3, '700 23px Georgia, serif', 'rgba(90,70,110,0.55)');
}

function drawMushrooms(ctx, variant) {
  const caps = variant
    ? [[196, 548, 17], [228, 552, 13]]
    : [[192, 550, 16], [214, 542, 20], [236, 552, 13]];
  for (const [x, y, r] of caps) {
    roundedRect(ctx, x - r * 0.34, y - r * 0.5, r * 0.68, r * 0.85, 5);
    ctx.fillStyle = '#f2ead8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - r * 0.42, r, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#c23b4e';
    ctx.fill();
    circle(ctx, x - r * 0.42, y - r * 0.85, r * 0.17, '#ffffff');
    circle(ctx, x + r * 0.3, y - r * 1.05, r * 0.2, '#ffffff');
    circle(ctx, x + r * 0.55, y - r * 0.62, r * 0.13, '#ffffff');
  }
  leaf(ctx, 178, 560, 24, -0.4, 7, '#43a05f');
  leaf(ctx, 252, 560, 24, Math.PI + 0.4, 7, '#33754e');
}

function drawSnail(ctx, variant) {
  const x = 384;
  const y = 548;
  ellipse(ctx, x + 6, y + 10, 30, 9, '#d9c39a');
  ellipse(ctx, x + 30, y + 2, 10, 8, '#e8d5ae');
  line(ctx, x + 34, y - 4, x + 40, y - 18, '#d9c39a', 3.4);
  line(ctx, x + 27, y - 4, x + 28, y - 19, '#d9c39a', 3.4);
  circle(ctx, x + 41, y - 20, 3.6, '#3c2c1c');
  circle(ctx, x + 28, y - 21, 3.6, '#3c2c1c');
  const shell = variant ? '#4a90c2' : '#e8836b';
  const spiral = variant ? '#2f648f' : '#c65d4b';
  circle(ctx, x - 8, y - 8, 21, shell);
  ctx.beginPath();
  ctx.arc(x - 8, y - 8, 14, 0.4, Math.PI * 1.85);
  ctx.strokeStyle = spiral;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 8, y - 8, 7, 0.4, Math.PI * 1.9);
  ctx.stroke();
  circle(ctx, x - 8, y - 8, 3, spiral);
}

function drawWateringCan(ctx, variant) {
  const x = 466;
  const y = 528;
  softShadow(ctx, x, y + 30, 40, 7);
  const body = variant ? '#c23b4e' : '#2f8a7a';
  const dark = variant ? '#9c2f3f' : '#22685c';
  ctx.beginPath(); // spout
  ctx.moveTo(x - 24, y + 8);
  ctx.lineTo(x - 52, y - 16);
  ctx.lineTo(x - 44, y - 24);
  ctx.lineTo(x - 16, y - 6);
  ctx.closePath();
  ctx.fillStyle = dark;
  ctx.fill();
  ellipse(ctx, x - 52, y - 20, 9, 6, dark, -0.7);
  roundedRect(ctx, x - 28, y - 18, 58, 46, 9);
  ctx.fillStyle = body;
  ctx.fill();
  ellipse(ctx, x + 1, y - 18, 29, 7, dark);
  ellipse(ctx, x + 1, y - 19, 20, 4.5, '#7fc4d8');
  ctx.beginPath(); // handle
  ctx.arc(x + 32, y + 4, 17, -1.25, 1.25);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 6;
  ctx.stroke();
  flowerHead(ctx, x + 1, y + 6, 9, 'rgba(255,255,255,0.85)', '#ffd166');
}

function drawHoseCoil(ctx, variant) {
  const x = 532;
  const y = 538;
  const tone = variant ? '#d9a441' : '#3f8a58';
  const dark = variant ? '#b58534' : '#2e6b46';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y - i * 9, 34 - i * 4, 13 - i * 1.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? dark : tone;
    ctx.lineWidth = 8;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 6);
  ctx.quadraticCurveTo(x - 52, y + 16, x - 66, y + 8);
  ctx.strokeStyle = tone;
  ctx.lineWidth = 8;
  ctx.stroke();
  roundedRect(ctx, x - 76, y - 2, 14, 12, 4);
  ctx.fillStyle = '#8a6a3a';
  ctx.fill();
}

// Dispatch one mutable object by catalogue id.
export function drawMutableObject(ctx, id, variant, pal, t) {
  switch (id) {
    case 'sign-number': drawSign(ctx, variant); break;
    case 'cloud': drawCloud(ctx, variant, pal); break;
    case 'hanging-pot': drawHangingPot(ctx, variant, pal); break;
    case 'clock': drawClock(ctx, variant); break;
    case 'lantern-left': drawLantern(ctx, 104, variant, pal, false); break;
    case 'lantern-right': drawLantern(ctx, 476, variant, pal, true); break;
    case 'banner-left': drawBanner(ctx, 40, variant, 0); break;
    case 'banner-right': drawBanner(ctx, 540, variant, 1); break;
    case 'string-bulb': break; // drawn with the string in scene.js
    case 'butterfly-a': drawButterfly(ctx, 216, 222, variant, t, false, '#9b6dd6', '#4ac2b0'); break;
    case 'butterfly-b': drawButterfly(ctx, 392, 196, variant, t + 2, true, '#f2a33d', '#f2a33d'); break;
    case 'cage-bird': drawCageBird(ctx, variant, t); break;
    case 'orchid-left': drawOrchid(ctx, 72, 372, variant, pal); break;
    case 'teapot': drawTeapot(ctx, variant); break;
    case 'book-row': drawBookRow(ctx, variant); break;
    case 'jar-row': drawJarRow(ctx, variant); break;
    case 'gnome-hat': drawGnome(ctx, variant, pal); break;
    case 'bee': drawBee(ctx, variant, t); break;
    case 'stool-plant': drawStoolPlant(ctx, variant, pal); break;
    case 'tulips-left': drawTulipsLeft(ctx, variant); break;
    case 'tulips-right': drawTulipsRight(ctx, variant); break;
    case 'fountain-frog': drawFrog(ctx, variant); break;
    case 'koi': drawKoi(ctx, variant, t); break;
    case 'cat': drawCat(ctx, variant, t); break;
    case 'mushrooms': drawMushrooms(ctx, variant); break;
    case 'snail': drawSnail(ctx, variant); break;
    case 'watering-can': drawWateringCan(ctx, variant); break;
    case 'hose-coil': drawHoseCoil(ctx, variant); break;
    default: break;
  }
}
