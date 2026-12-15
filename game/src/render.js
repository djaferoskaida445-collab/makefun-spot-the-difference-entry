// Canvas rendering for Meadow to Starlight: two near-identical procedural
// pictures, green rings on the differences already found, a pulsing hint
// ring, and the keyboard cursor. All art is drawn here — no image files.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }

const DRAW = {
  sun(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ctx.strokeStyle = e.color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25);
      ctx.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6);
      ctx.stroke();
    }
    circle(ctx, x, y, r, e.color);
    circle(ctx, x - r * 0.3, y - r * 0.15, r * 0.11, '#8a6d1a');
    circle(ctx, x + r * 0.3, y - r * 0.15, r * 0.11, '#8a6d1a');
    ctx.beginPath(); ctx.arc(x, y + r * 0.1, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#8a6d1a'; ctx.lineWidth = 3; ctx.stroke();
  },
  cloud(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ellipse(ctx, x, y, r * 1.5, r * 0.62, e.color);
    circle(ctx, x - r * 0.7, y - r * 0.25, r * 0.62, e.color);
    circle(ctx, x + r * 0.35, y - r * 0.45, r * 0.8, e.color);
    circle(ctx, x + r * 1.0, y - r * 0.1, r * 0.55, e.color);
  },
  bird(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ctx.strokeStyle = e.color; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - r * 0.7, y, r * 0.75, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.7, y, r * 0.75, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
  },
  star(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ctx.strokeStyle = e.color; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
    ctx.stroke();
    circle(ctx, x, y, r * 0.35, e.color);
  },
  house(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, s = e.s * w;
    rect(ctx, x - s * 0.55, y - s * 0.1, s * 1.1, s * 0.85, '#fff3d6');
    tri(ctx, x - s * 0.72, y - s * 0.08, x + s * 0.72, y - s * 0.08, x, y - s * 0.78, '#b5442c');
    rect(ctx, x + s * 0.32, y - s * 0.72, s * 0.18, s * 0.4, '#8d6e63');
    rect(ctx, x - s * 0.14, y + s * 0.28, s * 0.28, s * 0.47, '#7a4a21');
    circle(ctx, x + s * 0.08, y + s * 0.52, 3, '#ffd93b');
    const win = e.variant ? '#ffe082' : '#546e7a';
    rect(ctx, x - s * 0.45, y + s * 0.12, s * 0.24, s * 0.24, win);
    rect(ctx, x + s * 0.22, y + s * 0.12, s * 0.24, s * 0.24, win);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2;
    ctx.strokeRect(x - s * 0.45, y + s * 0.12, s * 0.24, s * 0.24);
    ctx.strokeRect(x + s * 0.22, y + s * 0.12, s * 0.24, s * 0.24);
  },
  boat(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, s = e.s * w;
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.95); ctx.lineTo(x, y + s * 0.1); ctx.stroke();
    tri(ctx, x + 3, y - s * 0.92, x + 3, y - s * 0.05, x + s * 0.62, y - s * 0.05, '#ffffff');
    tri(ctx, x - 3, y - s * 0.8, x - 3, y - s * 0.05, x - s * 0.45, y - s * 0.05, '#ffe082');
    ctx.beginPath();
    ctx.moveTo(x - s * 0.75, y + s * 0.08); ctx.lineTo(x + s * 0.75, y + s * 0.08);
    ctx.lineTo(x + s * 0.5, y + s * 0.42); ctx.lineTo(x - s * 0.5, y + s * 0.42);
    ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
  },
  tree(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, s = e.s * w;
    rect(ctx, x - s * 0.07, y + s * 0.35, s * 0.14, s * 0.55, '#6d4c41');
    circle(ctx, x, y, s * 0.52, e.color);
    circle(ctx, x - s * 0.4, y + s * 0.28, s * 0.38, e.color);
    circle(ctx, x + s * 0.4, y + s * 0.28, s * 0.38, e.color);
    circle(ctx, x - s * 0.18, y - s * 0.12, s * 0.07, '#ff5252');
    circle(ctx, x + s * 0.22, y + s * 0.18, s * 0.07, '#ff5252');
    circle(ctx, x + s * 0.02, y + s * 0.34, s * 0.07, '#ffd93b');
  },
  flower(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + r * 1.6); ctx.lineTo(x, y); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.62, e.color);
    }
    circle(ctx, x, y, r * 0.5, '#fff59d');
  },
  mushroom(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, s = e.s * w;
    rect(ctx, x - s * 0.28, y, s * 0.56, s * 0.7, '#fff3d6');
    ctx.beginPath(); ctx.arc(x, y + s * 0.05, s * 0.85, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
    circle(ctx, x - s * 0.35, y - s * 0.35, s * 0.14, '#ffffff');
    circle(ctx, x + s * 0.25, y - s * 0.5, s * 0.11, '#ffffff');
  },
  balloon(ctx, e, w, h) {
    const x = e.x * w, y = e.y * h, r = e.s * w;
    ctx.strokeStyle = '#455a64'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + r * 1.15);
    ctx.quadraticCurveTo(x + r * 0.5, y + r * 1.9, x - r * 0.2, y + r * 2.6); ctx.stroke();
    ellipse(ctx, x, y, r * 0.85, r * 1.05, e.color);
    tri(ctx, x - r * 0.16, y + r * 1.02, x + r * 0.16, y + r * 1.02, x, y + r * 1.28, e.color);
    ellipse(ctx, x - r * 0.3, y - r * 0.35, r * 0.2, r * 0.34, 'rgba(255,255,255,0.55)');
  },
};

function drawBackdrop(ctx, level, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(1, level.sky[1]);
  rect(ctx, 0, 0, w, h, sky);
  // Distant ridge, then rolling hill, then the ground the scene sits on.
  ctx.beginPath(); ctx.moveTo(0, h * 0.52);
  for (let x = 0; x <= w; x += w / 8) ctx.lineTo(x, h * (0.44 + 0.05 * Math.sin(x / w * 9)));
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = level.hill; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.3, h * 0.58, w * 0.62, h * 0.68);
  ctx.quadraticCurveTo(w * 0.85, h * 0.74, w, h * 0.7);
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = level.ground; ctx.fill();
  if (level.water) {
    rect(ctx, 0, h * 0.82, w, h * 0.18, level.water);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = h * (0.86 + i * 0.022);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 14) ctx.lineTo(x, y + Math.sin(x / 22 + i) * 2);
      ctx.stroke();
    }
  }
  // A winding path to the house door.
  ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.74);
  ctx.quadraticCurveTo(w * 0.36, h * 0.88, w * 0.3, h);
  ctx.lineTo(w * 0.42, h); ctx.quadraticCurveTo(w * 0.42, h * 0.86, w * 0.34, h * 0.74);
  ctx.closePath(); ctx.fillStyle = 'rgba(255,236,190,0.75)'; ctx.fill();
}

/**
 * Draw one picture. `marks` are the found differences (green rings on both
 * pictures), `hint` an unfound difference to pulse, `cursor` the keyboard
 * crosshair in 0..1 coords or null.
 */
export function drawPicture(ctx, level, elements, marks, hint, cursor, tick) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  drawBackdrop(ctx, level, w, h);
  const order = ['star', 'sun', 'cloud', 'bird', 'balloon', 'house', 'tree', 'boat', 'mushroom', 'flower'];
  for (const kind of order) {
    for (const e of elements) {
      if (e.kind === kind && !e.removed) DRAW[kind](ctx, e, w, h);
    }
  }
  for (const d of marks) {
    ctx.beginPath(); ctx.arc(d.x * w, d.y * h, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#00c853'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x * w, d.y * h, 36, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (hint) {
    const r = 34 + Math.sin(tick / 160) * 6;
    ctx.beginPath(); ctx.arc(hint.x * w, hint.y * h, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff9100'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (cursor) {
    const x = cursor.x * w, y = cursor.y * h;
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 22);
    ctx.stroke();
  }
}
