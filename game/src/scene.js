// scene.js — paints one panel of the twin conservatories: the glass
// dome, hills beyond it, shelves of plants, the fountain, flower beds
// and floor. Both panels run this same painter; the only divergence is
// variantFor(), which flips the chosen details on the right panel.

import { circle, ellipse, flowerHead, leaf, leafRosette, line, plantPot, roundedRect, softShadow } from './paint.js';
import { drawMutableObject } from './props.js';
import { PANEL_SIZE, variantFor } from './differences.js';
import { makeRng } from './rng.js';

// Fixed scatter for grass tufts, pebbles and tiny blooms (same both panels).
const SCATTER = (() => {
  const rng = makeRng(20261215);
  const items = [];
  for (let i = 0; i < 90; i++) {
    items.push({ x: 14 + rng() * 552, y: 438 + rng() * 132, s: 0.6 + rng(), k: i % 4 });
  }
  return items;
})();

const STARS = (() => {
  const rng = makeRng(777);
  return Array.from({ length: 70 }, () => ({ x: rng() * 580, y: rng() * 250, r: 0.8 + rng() * 1.7, p: rng() * 6.28 }));
})();

function drawSky(ctx, pal, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyMid);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_SIZE, 330);
  if (pal.orbKind === 'moon') {
    for (const s of STARS) {
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + s.p));
      circle(ctx, s.x, s.y, s.r, `rgba(255,250,225,${(0.75 * tw).toFixed(3)})`);
    }
    const halo = ctx.createRadialGradient(472, 82, 8, 472, 82, 78);
    halo.addColorStop(0, 'rgba(244,240,216,0.5)');
    halo.addColorStop(1, 'rgba(244,240,216,0)');
    circle(ctx, 472, 82, 78, halo);
    circle(ctx, 472, 82, 27, pal.orb);
    circle(ctx, 462, 74, 6, 'rgba(190,185,160,0.6)');
    circle(ctx, 482, 92, 4.5, 'rgba(190,185,160,0.55)');
    circle(ctx, 478, 70, 3.4, 'rgba(190,185,160,0.5)');
  } else {
    const halo = ctx.createRadialGradient(472, 82, 8, 472, 82, 110);
    halo.addColorStop(0, 'rgba(255,243,196,0.75)');
    halo.addColorStop(1, 'rgba(255,243,196,0)');
    circle(ctx, 472, 82, 110, halo);
    circle(ctx, 472, 82, 30, pal.orb);
    circle(ctx, 472, 82, 38, 'rgba(255,243,196,0.35)');
  }
  // two distant birds drifting beyond the glass, same in both panels
  for (const [bx, by, s] of [[238, 96, 1], [282, 78, 0.7]]) {
    const flap = Math.sin(t * 3 + bx) * 4 * s;
    ctx.beginPath();
    ctx.moveTo(bx - 13 * s, by + flap);
    ctx.quadraticCurveTo(bx - 4 * s, by - 6 * s, bx, by);
    ctx.quadraticCurveTo(bx + 4 * s, by - 6 * s, bx + 13 * s, by + flap);
    ctx.strokeStyle = pal.orbKind === 'moon' ? 'rgba(200,215,245,0.65)' : 'rgba(60,60,80,0.55)';
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();
  }
  // distant hills and a tree line beyond the glass
  ctx.beginPath();
  ctx.moveTo(0, 268);
  ctx.quadraticCurveTo(110, 196, 240, 244);
  ctx.quadraticCurveTo(380, 292, 470, 232);
  ctx.quadraticCurveTo(540, 198, 580, 238);
  ctx.lineTo(580, 330);
  ctx.lineTo(0, 330);
  ctx.closePath();
  ctx.fillStyle = pal.hillFar;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 306);
  ctx.quadraticCurveTo(150, 252, 300, 292);
  ctx.quadraticCurveTo(450, 330, 580, 282);
  ctx.lineTo(580, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fillStyle = pal.hillNear;
  ctx.fill();
  for (let i = 0; i < 16; i++) {
    const x = 12 + i * 36 + (i % 3) * 7;
    const y = 292 + Math.sin(i * 1.7) * 12;
    const h = 30 + (i % 4) * 8;
    ctx.beginPath();
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x, y - h);
    ctx.lineTo(x + 13, y);
    ctx.closePath();
    ctx.fillStyle = pal.hillNear;
    ctx.fill();
    line(ctx, x, y, x, y + 8, 'rgba(60,40,25,0.7)', 4);
  }
}

function drawGlassDome(ctx, pal) {
  ctx.fillStyle = pal.glassTint;
  ctx.fillRect(0, 0, PANEL_SIZE, 340);
  ctx.strokeStyle = pal.rib;
  ctx.lineWidth = 5;
  // arched ribs fanning to the crown
  for (const fx of [-40, 60, 160, 290, 420, 520, 620]) {
    ctx.beginPath();
    ctx.moveTo(fx, 344);
    ctx.quadraticCurveTo(290 + (fx - 290) * 0.62, 90, 290, -26);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // horizontal glazing bars following the dome curve
  for (const [y, sag] of [[66, 26], [138, 20], [212, 14], [286, 8]]) {
    ctx.beginPath();
    ctx.moveTo(-6, y + sag);
    ctx.quadraticCurveTo(290, y - sag, 586, y + sag);
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // a soft diagonal shine across the glass
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_SIZE, 340);
  ctx.clip();
  ctx.translate(290, 150);
  ctx.rotate(-0.5);
  const shine = ctx.createLinearGradient(-260, 0, 60, 0);
  shine.addColorStop(0, 'rgba(255,255,255,0)');
  shine.addColorStop(0.5, 'rgba(255,255,255,0.13)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(-260, -320, 320, 640);
  ctx.restore();
  circle(ctx, 290, 6, 13, pal.rib);
  circle(ctx, 290, 6, 7, '#d9b96a');
}

function drawStringLights(ctx, differences, side, pal, t) {
  const bulbVariant = variantFor(differences, 'string-bulb', side);
  const tones = ['#ffd98a', '#f2996b', '#e88ac0', '#7fe3d0', '#ffd98a', '#f2996b', '#e88ac0', '#7fe3d0', '#ffd98a'];
  ctx.beginPath();
  ctx.moveTo(58, 152);
  ctx.quadraticCurveTo(290, 222, 522, 152);
  ctx.strokeStyle = 'rgba(50,45,35,0.65)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const x = (1 - u) * (1 - u) * 58 + 2 * (1 - u) * u * 290 + u * u * 522;
    const y = (1 - u) * (1 - u) * 152 + 2 * (1 - u) * u * 222 + u * u * 152;
    line(ctx, x, y, x, y + 9, 'rgba(50,45,35,0.7)', 2);
    const isCentre = i === 4;
    if (isCentre && bulbVariant) {
      circle(ctx, x, y + 16, 6.5, 'rgba(120,120,120,0.55)'); // one dark bulb
      continue;
    }
    const flicker = 0.9 + 0.1 * Math.sin(t * 5 + i * 1.7);
    const halo = ctx.createRadialGradient(x, y + 16, 2, x, y + 16, 24);
    halo.addColorStop(0, tones[i] + 'b3');
    halo.addColorStop(1, tones[i] + '00');
    circle(ctx, x, y + 16, 24 * flicker, halo);
    circle(ctx, x, y + 16, 6.5, tones[i]);
    circle(ctx, x - 2, y + 13, 2, 'rgba(255,255,255,0.85)');
  }
  void pal;
}

function drawFloor(ctx, pal) {
  const grad = ctx.createLinearGradient(0, 424, 0, 580);
  grad.addColorStop(0, pal.floor);
  grad.addColorStop(1, pal.floorDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 424, PANEL_SIZE, 156);
  // tile seams in gentle perspective
  ctx.strokeStyle = 'rgba(60,42,28,0.35)';
  ctx.lineWidth = 2;
  for (const y of [448, 478, 514, 552]) {
    line(ctx, 0, y, PANEL_SIZE, y, 'rgba(60,42,28,0.3)', 2);
  }
  for (let i = -4; i <= 4; i++) {
    line(ctx, 290 + i * 62, 424, 290 + i * 104, 580, 'rgba(60,42,28,0.28)', 2);
  }
  // central stone path to the fountain
  ctx.beginPath();
  ctx.moveTo(246, 580);
  ctx.lineTo(268, 500);
  ctx.lineTo(312, 500);
  ctx.lineTo(338, 580);
  ctx.closePath();
  ctx.fillStyle = pal.path;
  ctx.fill();
  for (const [x, y, rx] of [[290, 528, 26], [288, 556, 32], [292, 506, 20]]) {
    ellipse(ctx, x, y, rx, 9, 'rgba(90,70,50,0.25)');
    ellipse(ctx, x, y - 2, rx - 3, 7.5, pal.path);
  }
  // scattered tufts, pebbles and tiny blooms
  for (const s of SCATTER) {
    if (s.k === 0) {
      leaf(ctx, s.x, s.y, 13 * s.s, -1.9, 4, pal.leafMid);
      leaf(ctx, s.x, s.y, 15 * s.s, -1.2, 4, pal.leafLight);
      leaf(ctx, s.x, s.y, 12 * s.s, -0.5, 4, pal.leafDark);
    } else if (s.k === 1) {
      ellipse(ctx, s.x, s.y, 6 * s.s, 3.6 * s.s, 'rgba(120,105,85,0.8)');
    } else if (s.k === 2) {
      flowerHead(ctx, s.x, s.y, 4.6 * s.s, '#f6e7f0', '#ffd166');
    } else {
      circle(ctx, s.x, s.y, 2.4 * s.s, 'rgba(255,240,200,0.7)');
    }
  }
}

function drawShelf(ctx, x, pal, flip) {
  // uprights and two boards; plants and props sit on top of these
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x, 296, 9, 142);
  ctx.fillRect(x + 147, 296, 9, 142);
  for (const y of [372, 432]) {
    roundedRect(ctx, x - 6, y, 168, 11, 4);
    ctx.fillStyle = '#8a6a4e';
    ctx.fill();
    roundedRect(ctx, x - 6, y, 168, 4, 2);
    ctx.fillStyle = '#a37f5c';
    ctx.fill();
  }
  roundedRect(ctx, x - 6, 290, 168, 10, 4);
  ctx.fillStyle = '#8a6a4e';
  ctx.fill();
  // static shelf dressing: small pots, a trailing vine, seed packets
  const pots = flip ? [26, 66, 118] : [30, 84, 124];
  for (const dx of pots) {
    plantPot(ctx, x + dx, 414, 30, 20, '#b45f41', '#c97452');
    leafRosette(ctx, x + dx, 410, 30, pal, 6, Math.PI * 0.95);
  }
  for (let i = 0; i < 3; i++) {
    const px = x + (flip ? 96 : 52) + i * 17;
    roundedRect(ctx, px, 404, 14, 26, 2);
    ctx.fillStyle = ['#e8a33d', '#63b374', '#e88ac0'][i];
    ctx.fill();
    circle(ctx, px + 7, 414, 4, 'rgba(255,255,255,0.85)');
  }
  ctx.beginPath();
  const vx = x + (flip ? 8 : 150);
  ctx.moveTo(vx, 300);
  ctx.quadraticCurveTo(vx + (flip ? -12 : 12), 356, vx, 412);
  ctx.strokeStyle = pal.leafMid;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    leaf(ctx, vx + Math.sin(i * 2.1) * 7, 318 + i * 22, 15, flip ? 2.7 : 0.45, 5.5, i % 2 ? pal.leafLight : pal.leafMid);
  }
}

function drawFountain(ctx, pal, t) {
  softShadow(ctx, 290, 532, 128, 16);
  // basin
  ctx.beginPath();
  ctx.moveTo(178, 486);
  ctx.quadraticCurveTo(186, 532, 290, 536);
  ctx.quadraticCurveTo(394, 532, 402, 486);
  ctx.closePath();
  ctx.fillStyle = '#7d8a8f';
  ctx.fill();
  ellipse(ctx, 290, 486, 112, 27, '#93a5ab');
  const water = ctx.createRadialGradient(290, 482, 10, 290, 486, 108);
  water.addColorStop(0, '#a8e0e8');
  water.addColorStop(1, '#4a90b8');
  ellipse(ctx, 290, 486, 100, 22, water);
  // ripples
  for (let i = 0; i < 3; i++) {
    const phase = (t * 0.35 + i / 3) % 1;
    ctx.beginPath();
    ctx.ellipse(290, 488, 18 + phase * 72, 4.5 + phase * 15, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - phase)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // lily pads
  for (const [x, y, r] of [[222, 496, 15], [362, 478, 12], [252, 474, 10]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath();
    ctx.fillStyle = pal.leafMid;
    ctx.fill();
  }
  flowerHead(ctx, 362, 474, 7, '#f6c8e0', '#ffd166');
  // pedestal and upper tier (the gnome stands in it)
  ctx.beginPath();
  ctx.moveTo(272, 486);
  ctx.lineTo(280, 424);
  ctx.lineTo(300, 424);
  ctx.lineTo(308, 486);
  ctx.closePath();
  ctx.fillStyle = '#84959c';
  ctx.fill();
  ellipse(ctx, 290, 420, 58, 15, '#93a5ab');
  ellipse(ctx, 290, 418, 50, 12, '#7fc4d8');
  ctx.beginPath();
  ctx.moveTo(238, 420);
  ctx.quadraticCurveTo(246, 442, 290, 444);
  ctx.quadraticCurveTo(334, 442, 342, 420);
  ctx.closePath();
  ctx.fillStyle = '#7d8a8f';
  ctx.fill();
  // falling water arcs, animated droplets
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(290 + s * 34, 402);
    ctx.quadraticCurveTo(290 + s * 84, 428, 290 + s * 88, 482);
    ctx.strokeStyle = 'rgba(190,235,250,0.75)';
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.8 + i / 4 + (s > 0 ? 0.13 : 0)) % 1;
      const x = (1 - u) * (1 - u) * (290 + s * 34) + 2 * (1 - u) * u * (290 + s * 84) + u * u * (290 + s * 88);
      const y = (1 - u) * (1 - u) * 402 + 2 * (1 - u) * u * 428 + u * u * 482;
      circle(ctx, x, y, 3.2, 'rgba(220,248,255,0.9)');
    }
    // spray from the gnome's rose height
    ctx.beginPath();
    ctx.moveTo(290 + s * 12, 392);
    ctx.quadraticCurveTo(290 + s * 44, 404, 290 + s * 48, 418);
    ctx.strokeStyle = 'rgba(190,235,250,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function drawBackdropPlants(ctx, pal) {
  // tall palm fronds sweeping in from the top corners
  for (const [x, dir] of [[6, 1], [574, -1]]) {
    for (let i = 0; i < 6; i++) {
      const angle = dir > 0 ? -0.25 - i * 0.24 : Math.PI + 0.25 + i * 0.24;
      leaf(ctx, x, 128 + i * 7, 128 - i * 9, angle, 15, i % 2 ? pal.leafDark : pal.leafMid, 'rgba(15,50,30,0.4)');
    }
  }
  // monstera cluster, lower right behind the hose
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    const len = 74 - Math.abs(i - 2.5) * 9;
    const ex = 548 + Math.cos(a) * len;
    const ey = 470 + Math.sin(a) * len;
    line(ctx, 548, 478, ex, ey, pal.leafDark, 4);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a + Math.PI / 2);
    ellipse(ctx, 0, 0, 21, 30, i % 2 ? pal.leafMid : pal.leafDark);
    ctx.strokeStyle = 'rgba(10,40,25,0.5)';
    ctx.lineWidth = 2.4;
    for (const dy of [-16, -5, 6, 16]) {
      line(ctx, -18, dy, -4, dy + 3, 'rgba(10,40,25,0.45)', 2.4);
      line(ctx, 18, dy, 4, dy + 3, 'rgba(10,40,25,0.45)', 2.4);
    }
    ctx.restore();
  }
  // fern bank, lower left behind the cat
  leafRosette(ctx, 34, 492, 76, pal, 9, Math.PI * 0.95);
  leafRosette(ctx, 66, 506, 54, pal, 7, Math.PI * 0.9);
  // flower beds the tulips grow from
  ellipse(ctx, 140, 492, 86, 24, '#4a3423');
  ellipse(ctx, 140, 486, 86, 22, '#5d4230');
  ellipse(ctx, 472, 506, 84, 24, '#4a3423');
  ellipse(ctx, 472, 500, 84, 22, '#5d4230');
  for (let i = 0; i < 12; i++) {
    leaf(ctx, 72 + i * 13, 492, 20, -1.9 + (i % 3) * 0.5, 6, i % 2 ? pal.leafMid : pal.leafLight);
    leaf(ctx, 404 + i * 13, 506, 20, -1.9 + (i % 3) * 0.5, 6, i % 2 ? pal.leafLight : pal.leafMid);
  }
}

// Paint a whole panel at (originX, originY) in canvas space.
// side 0 = left picture (always variant 0), side 1 = right picture.
export function drawPanel(ctx, originX, originY, pal, differences, side, t) {
  ctx.save();
  ctx.translate(originX, originY);
  roundedRect(ctx, 0, 0, PANEL_SIZE, PANEL_SIZE, 18);
  ctx.clip();
  const v = (id) => variantFor(differences, id, side);

  drawSky(ctx, pal, t);
  drawMutableObject(ctx, 'cloud', v('cloud'), pal, t);
  drawGlassDome(ctx, pal);
  drawMutableObject(ctx, 'hanging-pot', v('hanging-pot'), pal, t);
  drawMutableObject(ctx, 'sign-number', v('sign-number'), pal, t);
  drawMutableObject(ctx, 'clock', v('clock'), pal, t);
  drawMutableObject(ctx, 'lantern-left', v('lantern-left'), pal, t);
  drawMutableObject(ctx, 'lantern-right', v('lantern-right'), pal, t);
  drawStringLights(ctx, differences, side, pal, t);
  drawMutableObject(ctx, 'banner-left', v('banner-left'), pal, t);
  drawMutableObject(ctx, 'banner-right', v('banner-right'), pal, t);
  drawMutableObject(ctx, 'butterfly-a', v('butterfly-a'), pal, t);
  drawMutableObject(ctx, 'butterfly-b', v('butterfly-b'), pal, t);
  drawMutableObject(ctx, 'cage-bird', v('cage-bird'), pal, t);

  drawFloor(ctx, pal);
  drawBackdropPlants(ctx, pal);
  drawShelf(ctx, 24, pal, false);
  drawShelf(ctx, 400, pal, true);
  // a second, static orchid balances the right shelf
  drawMutableObject(ctx, 'orchid-left', v('orchid-left'), pal, t);
  ctx.save();
  ctx.translate(436, 0);
  ctx.scale(-1, 1);
  ctx.translate(-72, 0);
  drawMutableObject(ctx, 'orchid-left', 0, pal, t);
  ctx.restore();
  drawMutableObject(ctx, 'teapot', v('teapot'), pal, t);
  drawMutableObject(ctx, 'book-row', v('book-row'), pal, t);
  drawMutableObject(ctx, 'jar-row', v('jar-row'), pal, t);

  drawFountain(ctx, pal, t);
  drawMutableObject(ctx, 'gnome-hat', v('gnome-hat'), pal, t);
  drawMutableObject(ctx, 'koi', v('koi'), pal, t);
  drawMutableObject(ctx, 'fountain-frog', v('fountain-frog'), pal, t);
  drawMutableObject(ctx, 'bee', v('bee'), pal, t);
  drawMutableObject(ctx, 'stool-plant', v('stool-plant'), pal, t);
  drawMutableObject(ctx, 'tulips-left', v('tulips-left'), pal, t);
  drawMutableObject(ctx, 'tulips-right', v('tulips-right'), pal, t);
  drawMutableObject(ctx, 'cat', v('cat'), pal, t);
  drawMutableObject(ctx, 'mushrooms', v('mushrooms'), pal, t);
  drawMutableObject(ctx, 'snail', v('snail'), pal, t);
  drawMutableObject(ctx, 'watering-can', v('watering-can'), pal, t);
  drawMutableObject(ctx, 'hose-coil', v('hose-coil'), pal, t);

  // time-of-day wash and vignette tie the panel together
  ctx.fillStyle = pal.ambient;
  ctx.fillRect(0, 0, PANEL_SIZE, PANEL_SIZE);
  const vig = ctx.createRadialGradient(290, 290, 240, 290, 290, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,20,15,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_SIZE, PANEL_SIZE);
  ctx.restore();

  // frame
  roundedRect(ctx, originX, originY, PANEL_SIZE, PANEL_SIZE, 18);
  ctx.strokeStyle = pal.panelFrame;
  ctx.lineWidth = 7;
  ctx.stroke();
  roundedRect(ctx, originX + 6, originY + 6, PANEL_SIZE - 12, PANEL_SIZE - 12, 13);
  ctx.strokeStyle = 'rgba(217,185,106,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
