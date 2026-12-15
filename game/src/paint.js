// paint.js — small canvas shape helpers shared by the scene and props.
// Everything in the glasshouse is vector-drawn with these; there are no
// image assets anywhere in the game.

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// One pointed leaf from (x, y) toward angle, with a centre vein.
export function leaf(ctx, x, y, length, angle, width, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (vein) line(ctx, 2, 0, length - 3, 0, vein, 1.4);
  ctx.restore();
}

// A rosette of leaves fanning from one point — the workhorse plant.
export function leafRosette(ctx, x, y, size, palette, count = 7, spread = Math.PI) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const angle = -Math.PI / 2 + (t - 0.5) * spread;
    const len = size * (0.72 + 0.38 * Math.sin(t * Math.PI));
    const tone = i % 3 === 0 ? palette.leafLight : i % 3 === 1 ? palette.leafMid : palette.leafDark;
    leaf(ctx, x, y, len, angle, len * 0.21, tone, 'rgba(20,60,35,0.35)');
  }
}

// Five-petal flower head with a contrasting heart.
export function flowerHead(ctx, x, y, r, petal, heart) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62,
      r * 0.58, r * 0.4, petal, a);
  }
  circle(ctx, x, y, r * 0.34, heart);
}

// Terracotta-style pot with a rim; (x, y) is the centre of the rim.
export function plantPot(ctx, x, y, w, h, body = '#b45f41', rim = '#c97452') {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w * 0.36, y + h);
  ctx.lineTo(x - w * 0.36, y + h);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  roundedRect(ctx, x - w / 2 - 3, y - 7, w + 6, 11, 4);
  ctx.fillStyle = rim;
  ctx.fill();
  ellipse(ctx, x, y - 3, w / 2 - 2, 4, '#4a3423');
}

export function softShadow(ctx, x, y, rx, ry) {
  ellipse(ctx, x, y, rx, ry, 'rgba(30,25,15,0.18)');
}

// Four-point sparkle star, the game's signature glint.
export function sparkleStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function label(ctx, text, x, y, font, fill, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
