// Canvas painter: turns element records (see the scene modules) into a
// postcard picture. Both panels run through this exact code — the right
// panel simply receives a mutated element list — so the two pictures
// share one style by construction. Panel space is 560x420 units.

export const PANEL_W = 560;
export const PANEL_H = 420;

const TAU = Math.PI * 2;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function stroke(ctx, color, width, path) {
  ctx.beginPath(); path();
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function shade(ctx, alpha, path) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#1c1430';
  ctx.beginPath(); path(); ctx.fill(); ctx.restore();
}
function glow(ctx, x, y, r, color, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
const OUTLINE = 'rgba(28,20,48,0.16)';
function outline(ctx, width = 1.6) {
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = width; ctx.stroke();
}

// --- sky things -------------------------------------------------------
function paintSun(ctx, el) {
  const s = el.s;
  glow(ctx, 0, 0, s * 2.1, el.c, 0.5);
  stroke(ctx, el.c, s * 0.14, () => {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.4;
      ctx.moveTo(Math.cos(a) * s * 1.18, Math.sin(a) * s * 1.18);
      ctx.lineTo(Math.cos(a) * s * 1.48, Math.sin(a) * s * 1.48);
    }
  });
  circle(ctx, 0, 0, s, el.c); outline(ctx);
  circle(ctx, -s * 0.25, -s * 0.25, s * 0.62, 'rgba(255,255,255,0.35)');
}
function paintMoon(ctx, el) {
  const s = el.s;
  glow(ctx, 0, 0, s * 1.9, el.c, 0.4);
  ctx.beginPath();
  ctx.arc(0, 0, s, Math.PI * 0.32, Math.PI * 1.68);
  ctx.arc(s * 0.48, 0, s * 0.84, Math.PI * 1.52, Math.PI * 0.48, true);
  ctx.closePath(); ctx.fillStyle = el.c; ctx.fill(); outline(ctx);
}
function paintStar(ctx, el) {
  const s = el.s;
  glow(ctx, 0, 0, s * 2.2, el.c, 0.45);
  poly(ctx, [[0, -s], [s * 0.28, -s * 0.28], [s, 0], [s * 0.28, s * 0.28],
    [0, s], [-s * 0.28, s * 0.28], [-s, 0], [-s * 0.28, -s * 0.28]], el.c);
}
function paintCloud(ctx, el) {
  const s = el.s;
  ctx.save(); ctx.globalAlpha = 0.94;
  ellipse(ctx, 0, s * 0.18, s, s * 0.42, el.c);
  circle(ctx, -s * 0.45, 0, s * 0.42, el.c);
  circle(ctx, 0, -s * 0.28, s * 0.55, el.c);
  circle(ctx, s * 0.48, -s * 0.05, s * 0.4, el.c);
  ctx.restore();
}
function paintBird(ctx, el) {
  const s = el.s;
  stroke(ctx, el.c, Math.max(2, s * 0.2), () => {
    ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.45, -s * 0.75, 0, 0);
    ctx.quadraticCurveTo(s * 0.45, -s * 0.75, s, 0);
  });
}
function paintBalloon(ctx, el) {
  const s = el.s;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.25, s * 0.82, s, 0, 0, TAU); ctx.clip();
  rect(ctx, -s, -s * 1.3, s * 2, s * 2.2, el.c2 || '#fff1d6');
  for (let i = -2; i <= 2; i += 2) rect(ctx, i * s * 0.34 - s * 0.17, -s * 1.3, s * 0.34, s * 2.2, el.c);
  shade(ctx, 0.14, () => ctx.ellipse(s * 0.55, -s * 0.25, s * 0.5, s, 0, 0, TAU));
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.25, s * 0.82, s, 0, 0, TAU); outline(ctx);
  stroke(ctx, '#6b4a2b', 1.8, () => {
    ctx.moveTo(-s * 0.4, s * 0.62); ctx.lineTo(-s * 0.3, s * 1.05);
    ctx.moveTo(s * 0.4, s * 0.62); ctx.lineTo(s * 0.3, s * 1.05);
  });
  rrect(ctx, -s * 0.34, s * 1.02, s * 0.68, s * 0.5, 3, '#96662f'); outline(ctx);
}
function paintKite(ctx, el) {
  const s = el.s;
  poly(ctx, [[0, -s], [s * 0.72, 0], [0, s * 1.05], [-s * 0.72, 0]], el.c);
  poly(ctx, [[0, -s], [s * 0.72, 0], [0, 0]], el.c2 || '#d94f4f');
  stroke(ctx, 'rgba(28,20,48,0.35)', 1.4, () => {
    ctx.moveTo(0, s * 1.05);
    ctx.quadraticCurveTo(s * 0.7, s * 1.6, s * 0.25, s * 2.2);
  });
  for (let i = 1; i <= 3; i++) {
    const t = i / 3.4;
    circle(ctx, Math.sin(t * 2.4) * s * 0.42, s * (1.05 + t * 1.15), s * 0.14, i % 2 ? el.c : el.c2);
  }
}

// --- landscape --------------------------------------------------------
function paintMountain(ctx, el) {
  const s = el.s;
  poly(ctx, [[-s, s * 0.72], [0, -s * 0.78], [s, s * 0.72]], el.c);
  shade(ctx, 0.18, () => { ctx.moveTo(0, -s * 0.78); ctx.lineTo(s, s * 0.72); ctx.lineTo(s * 0.18, s * 0.72); ctx.closePath(); });
  poly(ctx, [[-s * 0.3, -s * 0.33], [0, -s * 0.78], [s * 0.3, -s * 0.33],
    [s * 0.14, -s * 0.44], [0, -s * 0.3], [-s * 0.15, -s * 0.46]], el.c2 || '#ffffff');
}
function paintHill(ctx, el) {
  ellipse(ctx, 0, el.s * 0.62, el.s, el.s * 0.58, el.c);
  ellipse(ctx, -el.s * 0.3, el.s * 0.42, el.s * 0.55, el.s * 0.3, 'rgba(255,255,255,0.10)');
}
function paintDune(ctx, el) {
  const s = el.s;
  ellipse(ctx, 0, s * 0.66, s, s * 0.6, el.c);
  stroke(ctx, 'rgba(255,255,255,0.5)', 3, () => {
    ctx.moveTo(-s * 0.85, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.02, s * 0.8, s * 0.42);
  });
  stroke(ctx, 'rgba(160,110,50,0.35)', 2.4, () => {
    ctx.moveTo(-s * 0.6, s * 0.72);
    ctx.quadraticCurveTo(0, s * 0.38, s * 0.62, s * 0.68);
  });
}
function paintSkyline(ctx, el) {
  const w = el.s * 1.87, base = el.s * 0.36;
  let x = -w / 2, i = 0;
  while (x < w / 2 - 20) {
    const bw = 34 + ((i * 37) % 30);
    const bh = 58 + ((i * 53) % 66);
    rect(ctx, x, base - bh, bw, bh, el.c);
    if (i % 3 === 1) { // dome
      ctx.beginPath(); ctx.arc(x + bw / 2, base - bh, bw * 0.42, Math.PI, 0);
      ctx.fillStyle = el.c; ctx.fill();
      rect(ctx, x + bw / 2 - 1.5, base - bh - bw * 0.42 - 12, 3, 12, el.c);
      circle(ctx, x + bw / 2, base - bh - bw * 0.42 - 14, 3.4, el.c2);
    }
    for (let wy = base - bh + 12; wy < base - 10; wy += 15)
      for (let wx = x + 7; wx < x + bw - 6; wx += 13)
        if (((wx * 7 + wy * 13) % 5) < 2) rect(ctx, wx, wy, 5, 7, el.c2);
    x += bw + 4; i++;
  }
}
function paintPond(ctx, el) {
  const s = el.s;
  ellipse(ctx, 0, 0, s, s * 0.34, el.c); outline(ctx, 2);
  ellipse(ctx, -s * 0.18, -s * 0.05, s * 0.66, s * 0.2, 'rgba(255,255,255,0.28)');
  const n = el.n || 4;
  for (let i = 0; i < n; i++) {
    const px = -s * 0.72 + (i / Math.max(1, n - 1)) * s * 1.44;
    const py = ((i * 29) % 3 - 1) * s * 0.13;
    stroke(ctx, el.c2 || '#ffffff', 2.4, () => {
      ctx.moveTo(px - 7, py); ctx.lineTo(px + 7, py);
      ctx.moveTo(px, py - 5); ctx.lineTo(px, py + 5);
    });
  }
}
function paintStones(ctx, el) {
  const n = el.n || 4;
  for (let i = 0; i < n; i++) {
    const px = -el.s + (i / Math.max(1, n - 1)) * el.s * 2;
    ellipse(ctx, px, Math.sin(i * 1.7) * 4, el.s * 0.24, el.s * 0.11, el.c);
    outline(ctx, 1.2);
  }
}
function paintRug(ctx, el) {
  const s = el.s;
  poly(ctx, [[-s * 0.72, -s * 0.2], [s * 0.72, -s * 0.2], [s, s * 0.26], [-s, s * 0.26]], el.c);
  poly(ctx, [[-s * 0.58, -s * 0.12], [s * 0.58, -s * 0.12], [s * 0.8, s * 0.18], [-s * 0.8, s * 0.18]], el.c2);
  const off = el.flip ? s * 0.22 : -s * 0.22;
  poly(ctx, [[off, -s * 0.14], [off + s * 0.2, s * 0.02], [off, s * 0.18], [off - s * 0.2, s * 0.02]], el.c);
  circle(ctx, -off, s * 0.02, s * 0.07, el.c);
}

// --- plants -----------------------------------------------------------
function paintPine(ctx, el) {
  const s = el.s;
  rect(ctx, -s * 0.09, s * 0.55, s * 0.18, s * 0.5, '#6b4a2b');
  [[0.72, 0.62], [0.56, 0.18], [0.4, -0.26]].forEach(([w, y]) => {
    poly(ctx, [[-s * w, s * (y + 0.42)], [0, s * (y - 0.42)], [s * w, s * (y + 0.42)]], el.c);
  });
  circle(ctx, -s * 0.2, s * 0.1, s * 0.07, 'rgba(255,255,255,0.75)');
  circle(ctx, s * 0.26, s * 0.5, s * 0.06, 'rgba(255,255,255,0.7)');
}
function paintTree(ctx, el) {
  const s = el.s;
  stroke(ctx, '#6b4a2b', s * 0.18, () => {
    ctx.moveTo(0, s); ctx.quadraticCurveTo(s * 0.08, s * 0.3, 0, -s * 0.1);
  });
  circle(ctx, -s * 0.45, -s * 0.28, s * 0.5, el.c);
  circle(ctx, s * 0.45, -s * 0.28, s * 0.5, el.c);
  circle(ctx, 0, -s * 0.62, s * 0.58, el.c);
  circle(ctx, -s * 0.2, -s * 0.72, s * 0.3, 'rgba(255,255,255,0.16)');
  const n = el.n || 0;
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n)) * TAU + 0.6;
    circle(ctx, Math.cos(a) * s * 0.55, -s * 0.45 + Math.sin(a) * s * 0.42, s * 0.13, el.c2 || '#d94f4f');
  }
}
function paintPalm(ctx, el) {
  const s = el.s;
  stroke(ctx, el.c2 || '#8a5a33', s * 0.16, () => {
    ctx.moveTo(0, s);
    ctx.quadraticCurveTo(s * 0.34, s * 0.1, s * 0.52, -s * 0.62);
  });
  const cx = s * 0.52, cy = -s * 0.62;
  // Fronds arc up first, then droop at the tip, like a real palm crown.
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.02 + i * 0.16); // spread across the top half
    const len = s * (0.92 + (i % 2) * 0.18);
    const tipX = cx + Math.cos(a) * len;
    const tipY = cy - Math.sin(a) * len * 0.52 + s * 0.34;
    stroke(ctx, el.c, s * 0.085, () => {
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(
        cx + Math.cos(a) * len * 0.55, cy - Math.sin(a) * len * 0.72 - s * 0.12,
        tipX, tipY);
    });
    // a few leaflet ticks along the outer half of each frond
    stroke(ctx, el.c, s * 0.045, () => {
      for (let t = 0.55; t <= 0.95; t += 0.2) {
        const px = cx + Math.cos(a) * len * t;
        const py = cy - Math.sin(a) * len * 0.6 * t + s * 0.34 * t * t;
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a + 0.9) * s * 0.16, py + Math.sin(a + 0.9) * s * 0.16);
      }
    });
  }
  const n = el.n || 3;
  for (let i = 0; i < n; i++)
    circle(ctx, cx + (i - (n - 1) / 2) * s * 0.2, cy + s * 0.14, s * 0.11, '#7a4a2b');
}
function paintCactus(ctx, el) {
  const s = el.s;
  const arm = (dir, h) => {
    stroke(ctx, el.c, s * 0.3, () => {
      ctx.moveTo(dir * s * 0.18, s * 0.12);
      ctx.lineTo(dir * s * 0.58, s * 0.12);
      ctx.lineTo(dir * s * 0.58, s * 0.12 - h);
    });
  };
  arm(-1, s * 0.72); arm(1, s * 0.48);
  rrect(ctx, -s * 0.24, -s, s * 0.48, s * 2, s * 0.24, el.c); outline(ctx);
  stroke(ctx, 'rgba(255,255,255,0.35)', 2, () => {
    ctx.moveTo(-s * 0.1, -s * 0.8); ctx.lineTo(-s * 0.1, s * 0.8);
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    circle(ctx, Math.cos(a) * s * 0.16, -s * 1.04 + Math.sin(a) * s * 0.1, s * 0.11, el.c2 || '#ff8fab');
  }
  circle(ctx, 0, -s * 1.04, s * 0.09, '#ffd76e');
}
function paintBush(ctx, el) {
  const s = el.s;
  circle(ctx, -s * 0.45, s * 0.18, s * 0.5, el.c);
  circle(ctx, s * 0.45, s * 0.18, s * 0.5, el.c);
  circle(ctx, 0, -s * 0.18, s * 0.58, el.c);
  const n = el.n || 0;
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n)) * TAU + 0.4;
    circle(ctx, Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.34, s * 0.11, el.c2 || '#ff8fab');
  }
}
function paintFlower(ctx, el) {
  const s = el.s;
  stroke(ctx, '#4a8a52', Math.max(1.6, s * 0.22), () => {
    ctx.moveTo(0, s * 1.5); ctx.quadraticCurveTo(s * 0.2, s * 0.7, 0, s * 0.15);
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    circle(ctx, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.48, el.c);
  }
  circle(ctx, 0, 0, s * 0.36, '#ffd23f');
}
function paintGrass(ctx, el) {
  const s = el.s, n = el.n || 4;
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * s * 0.34;
    stroke(ctx, el.c, Math.max(1.8, s * 0.16), () => {
      ctx.moveTo(dx, s * 0.7);
      ctx.quadraticCurveTo(dx + s * 0.12, 0, dx + (i % 2 ? s * 0.42 : -s * 0.3), -s * 0.72);
    });
  }
}
function paintReed(ctx, el) {
  paintGrass(ctx, el);
  const s = el.s, n = el.n || 4;
  for (let i = 0; i < n; i += 2) {
    const dx = (i - (n - 1) / 2) * s * 0.34;
    rrect(ctx, dx - s * 0.09, -s * 0.95, s * 0.18, s * 0.5, s * 0.09, '#7a4a2b');
  }
}
function paintMushroom(ctx, el) {
  const s = el.s;
  rrect(ctx, -s * 0.26, -s * 0.1, s * 0.52, s * 0.85, s * 0.2, '#fff3da');
  ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s, s * 0.72, 0, Math.PI, 0);
  ctx.closePath(); ctx.fillStyle = el.c; ctx.fill(); outline(ctx);
  circle(ctx, -s * 0.42, -s * 0.42, s * 0.14, '#ffffff');
  circle(ctx, s * 0.3, -s * 0.55, s * 0.11, '#ffffff');
  circle(ctx, s * 0.08, -s * 0.28, s * 0.09, '#ffffff');
}
function paintRock(ctx, el) {
  const s = el.s;
  poly(ctx, [[-s, s * 0.55], [-s * 0.55, -s * 0.4], [s * 0.1, -s * 0.72],
    [s * 0.85, -s * 0.15], [s, s * 0.55]], el.c);
  shade(ctx, 0.16, () => {
    ctx.moveTo(s * 0.1, -s * 0.72); ctx.lineTo(s * 0.85, -s * 0.15);
    ctx.lineTo(s, s * 0.55); ctx.lineTo(s * 0.2, s * 0.55); ctx.closePath();
  });
}

// --- buildings & camp -------------------------------------------------
function paintHouse(ctx, el) {
  const s = el.s;
  rect(ctx, s * 0.42, -s * 1.18, s * 0.24, s * 0.5, '#9a8a7a');
  rrect(ctx, -s * 0.85, -s * 0.35, s * 1.7, s * 1.3, 3, el.c); outline(ctx);
  poly(ctx, [[-s * 1.02, -s * 0.3], [0, -s * 1.18], [s * 1.02, -s * 0.3]], el.c2);
  shade(ctx, 0.15, () => {
    ctx.moveTo(0, -s * 1.18); ctx.lineTo(s * 1.02, -s * 0.3); ctx.lineTo(0, -s * 0.3); ctx.closePath();
  });
  const doorX = el.flip ? s * 0.34 : -s * 0.62;
  rrect(ctx, doorX, s * 0.18, s * 0.42, s * 0.77, s * 0.16, '#7a4a2b');
  circle(ctx, doorX + s * 0.32, s * 0.58, s * 0.045, '#ffd76e');
  const n = el.n || 2;
  for (let i = 0; i < n; i++) {
    const wx = -s * 0.68 + i * (s * 1.36 / Math.max(1, n - 0.4));
    if (Math.abs(wx - doorX) < s * 0.3) continue;
    rrect(ctx, wx, -s * 0.08, s * 0.34, s * 0.4, 2, '#ffd76e');
    stroke(ctx, '#7a4a2b', 1.8, () => {
      ctx.moveTo(wx + s * 0.17, -s * 0.08); ctx.lineTo(wx + s * 0.17, s * 0.32);
      ctx.moveTo(wx, s * 0.12); ctx.lineTo(wx + s * 0.34, s * 0.12);
    });
  }
}
function paintTower(ctx, el) {
  const s = el.s;
  rrect(ctx, -s * 0.5, -s * 0.7, s, s * 1.85, 3, el.c); outline(ctx);
  poly(ctx, [[-s * 0.66, -s * 0.68], [0, -s * 1.95], [s * 0.66, -s * 0.68]], el.c2);
  circle(ctx, 0, -s * 2.02, s * 0.1, '#ffd76e');
  circle(ctx, 0, -s * 0.28, s * 0.34, '#fffaf0'); outline(ctx, 2);
  stroke(ctx, '#33415e', 2.6, () => {
    ctx.moveTo(0, -s * 0.28); ctx.lineTo(0, -s * 0.52);
    ctx.moveTo(0, -s * 0.28); ctx.lineTo(s * 0.2, -s * 0.18);
  });
  rrect(ctx, -s * 0.16, s * 0.32, s * 0.32, s * 0.5, s * 0.14, '#ffd76e');
  rrect(ctx, -s * 0.22, s * 0.68, s * 0.44, s * 0.47, s * 0.18, '#7a4a2b');
}
function paintTent(ctx, el) {
  const s = el.s;
  ctx.save();
  poly(ctx, [[-s, s * 0.8], [0, -s * 0.85], [s, s * 0.8]], el.c);
  ctx.beginPath();
  ctx.moveTo(-s, s * 0.8); ctx.lineTo(0, -s * 0.85); ctx.lineTo(s, s * 0.8); ctx.closePath();
  ctx.clip();
  const off = el.flip ? s * 0.3 : 0;
  for (let i = -3; i < 4; i += 2) rect(ctx, i * s * 0.3 + off, -s, s * 0.3, s * 2, el.c2);
  shade(ctx, 0.16, () => { ctx.moveTo(0, -s * 0.85); ctx.lineTo(s, s * 0.8); ctx.lineTo(0, s * 0.8); ctx.closePath(); });
  ctx.restore();
  poly(ctx, [[-s * 0.3, s * 0.8], [0, -s * 0.05], [s * 0.3, s * 0.8]], '#4a2c20');
  stroke(ctx, '#6b4a2b', 3, () => { ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, -s * 1.12); });
}
function paintStall(ctx, el) {
  const s = el.s;
  rect(ctx, -s * 0.92, -s * 0.32, s * 0.12, s * 1.25, '#6b4a2b');
  rect(ctx, s * 0.8, -s * 0.32, s * 0.12, s * 1.25, '#6b4a2b');
  rrect(ctx, -s * 0.95, s * 0.28, s * 1.9, s * 0.68, 3, '#8a5a33'); outline(ctx);
  for (let i = 0; i < 4; i++) rect(ctx, -s * 0.95, s * (0.44 + i * 0.15), s * 1.9, 2, 'rgba(0,0,0,0.18)');
  const goods = ['#e8483f', '#f2b134', '#57b06a', '#ff8fab', '#2ec4b6', '#e8734a'];
  const n = el.n || 5;
  for (let i = 0; i < n; i++) {
    const gx = -s * 0.72 + i * (s * 1.44 / Math.max(1, n - 1));
    circle(ctx, gx, s * 0.2, s * 0.15, goods[i % goods.length]);
    circle(ctx, gx - s * 0.05, s * 0.14, s * 0.05, 'rgba(255,255,255,0.5)');
  }
  // striped awning with scalloped edge; flip shifts the stripe phase
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-s * 1.08, -s * 0.28); ctx.lineTo(-s * 0.8, -s * 0.92);
  ctx.lineTo(s * 0.8, -s * 0.92); ctx.lineTo(s * 1.08, -s * 0.28); ctx.closePath();
  ctx.clip();
  const off = el.flip ? s * 0.19 : 0;
  for (let i = -4; i < 5; i++)
    rect(ctx, i * s * 0.38 + off, -s, s * 0.38, s * 0.85, i % 2 ? el.c : el.c2);
  ctx.restore();
  for (let i = 0; i < 6; i++)
    circle(ctx, -s * 0.9 + i * s * 0.36, -s * 0.27, s * 0.13, i % 2 ? el.c2 : el.c);
  glow(ctx, 0, s * 0.05, s * 1.05, '#ffd76e', 0.16);
}
function paintWell(ctx, el) {
  const s = el.s;
  rect(ctx, -s * 0.85, -s * 1.05, s * 0.14, s * 1.5, '#6b4a2b');
  rect(ctx, s * 0.71, -s * 1.05, s * 0.14, s * 1.5, '#6b4a2b');
  poly(ctx, [[-s * 1.05, -s * 1.0], [0, -s * 1.55], [s * 1.05, -s * 1.0]], el.c2);
  stroke(ctx, '#4a3a2b', 2, () => { ctx.moveTo(0, -s * 1.02); ctx.lineTo(0, -s * 0.42); });
  rrect(ctx, -s * 0.2, -s * 0.44, s * 0.4, s * 0.36, 3, '#96662f');
  rrect(ctx, -s * 0.8, -s * 0.05, s * 1.6, s * 0.85, 5, el.c); outline(ctx);
  ellipse(ctx, 0, -s * 0.05, s * 0.8, s * 0.2, '#8a7a63');
  ellipse(ctx, 0, -s * 0.05, s * 0.62, s * 0.14, '#2e6b8b');
  stroke(ctx, 'rgba(0,0,0,0.18)', 2, () => {
    ctx.moveTo(-s * 0.8, s * 0.3); ctx.lineTo(s * 0.8, s * 0.3);
    ctx.moveTo(-s * 0.3, -s * 0.02); ctx.lineTo(-s * 0.3, s * 0.3);
    ctx.moveTo(s * 0.35, s * 0.3); ctx.lineTo(s * 0.35, s * 0.78);
  });
}

// --- market & camp props ----------------------------------------------
function paintLantern(ctx, el) {
  const s = el.s;
  glow(ctx, 0, 0, s * 2.0, el.c, 0.4);
  stroke(ctx, 'rgba(20,16,40,0.55)', 2, () => { ctx.moveTo(0, -s * 2.1); ctx.lineTo(0, -s * 0.95); });
  rect(ctx, -s * 0.34, -s * 1.02, s * 0.68, s * 0.18, '#8a5a33');
  ellipse(ctx, 0, 0, s * 0.78, s * 0.92, el.c); outline(ctx);
  stroke(ctx, 'rgba(0,0,0,0.22)', 1.8, () => {
    [-0.45, 0, 0.45].forEach((k) => {
      ctx.moveTo(k * s * 0.9, -s * 0.8);
      ctx.quadraticCurveTo(k * s * 1.25, 0, k * s * 0.9, s * 0.8);
    });
  });
  ellipse(ctx, -s * 0.25, -s * 0.3, s * 0.24, s * 0.36, 'rgba(255,255,255,0.4)');
  rect(ctx, -s * 0.3, s * 0.9, s * 0.6, s * 0.16, '#8a5a33');
  stroke(ctx, '#d94f4f', 2.4, () => {
    [-0.16, 0, 0.16].forEach((k) => { ctx.moveTo(k * s, s * 1.05); ctx.lineTo(k * s, s * 1.5); });
  });
}
function paintLamp(ctx, el) {
  const s = el.s;
  glow(ctx, 0, -s * 1.05, s * 1.7, el.c, 0.45);
  rect(ctx, -s * 0.07, -s * 0.85, s * 0.14, s * 1.95, '#33415e');
  rrect(ctx, -s * 0.34, -s * 1.42, s * 0.68, s * 0.72, 4, el.c); outline(ctx, 2.4);
  poly(ctx, [[-s * 0.46, -s * 1.4], [0, -s * 1.78], [s * 0.46, -s * 1.4]], '#33415e');
  circle(ctx, 0, -s * 1.06, s * 0.17, '#fff6d8');
  rrect(ctx, -s * 0.3, s * 1.02, s * 0.6, s * 0.16, 3, '#33415e');
}
function paintBanner(ctx, el) {
  const s = el.s, n = el.n || 7;
  stroke(ctx, 'rgba(20,16,40,0.6)', 2.2, () => {
    ctx.moveTo(-s, -s * 0.32);
    ctx.quadraticCurveTo(0, s * 0.34, s, -s * 0.32);
  });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = -s + t * s * 2;
    const py = -s * 0.32 + Math.sin(t * Math.PI) * s * 0.33;
    const col = (i + (el.flip ? 1 : 0)) % 2 ? el.c : el.c2;
    poly(ctx, [[px - s * 0.11, py], [px + s * 0.11, py], [px, py + s * 0.34]], col);
  }
}
function paintLights(ctx, el) {
  const s = el.s, n = el.n || 7;
  stroke(ctx, 'rgba(20,16,40,0.55)', 2, () => {
    ctx.moveTo(-s, -s * 0.22);
    ctx.quadraticCurveTo(0, s * 0.3, s, -s * 0.22);
  });
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const px = -s * 0.92 + t * s * 1.84;
    const py = -s * 0.2 + Math.sin(t * Math.PI) * s * 0.26;
    glow(ctx, px, py + 7, 15, el.c, 0.5);
    circle(ctx, px, py + 7, 5.2, el.c);
    circle(ctx, px - 1.6, py + 5.4, 1.8, '#ffffff');
  }
}
function paintFlag(ctx, el) {
  const s = el.s;
  rect(ctx, -1.6, -s * 1.15, 3.2, s * 2.3, '#6b4a2b');
  circle(ctx, 0, -s * 1.22, s * 0.13, '#ffd76e');
  poly(ctx, [[0, -s * 1.12], [s * 1.35, -s * 0.82], [0, -s * 0.5]], el.c);
  poly(ctx, [[0, -s * 1.12], [s * 0.62, -s * 0.97], [0, -s * 0.8]], 'rgba(255,255,255,0.35)');
}
function paintSign(ctx, el) {
  const s = el.s;
  rect(ctx, -s * 0.09, -s * 0.5, s * 0.18, s * 1.6, '#6b4a2b');
  rrect(ctx, -s * 0.95, -s * 1.05, s * 1.9, s * 0.72, 5, el.c); outline(ctx, 2);
  poly(ctx, [[-s * 0.55, -s * 0.82], [s * 0.25, -s * 0.82], [s * 0.25, -s * 1.0],
    [s * 0.68, -s * 0.69], [s * 0.25, -s * 0.38], [s * 0.25, -s * 0.56],
    [-s * 0.55, -s * 0.56]], el.c2 || '#fff3da');
}
function paintFence(ctx, el) {
  const s = el.s, n = el.n || 5;
  rect(ctx, -s, -s * 0.28, s * 2, s * 0.13, el.c);
  rect(ctx, -s, s * 0.22, s * 2, s * 0.13, el.c);
  for (let i = 0; i < n; i++) {
    const px = -s + (i / Math.max(1, n - 1)) * s * 2;
    poly(ctx, [[px - s * 0.11, s * 0.62], [px - s * 0.11, -s * 0.5], [px, -s * 0.72],
      [px + s * 0.11, -s * 0.5], [px + s * 0.11, s * 0.62]], el.c);
  }
}
function paintCrate(ctx, el) {
  const s = el.s;
  rrect(ctx, -s, -s * 0.8, s * 2, s * 1.6, 3, el.c); outline(ctx, 2);
  stroke(ctx, 'rgba(0,0,0,0.28)', 2.4, () => {
    ctx.moveTo(-s, -s * 0.27); ctx.lineTo(s, -s * 0.27);
    ctx.moveTo(-s, s * 0.27); ctx.lineTo(s, s * 0.27);
    ctx.moveTo(-s, -s * 0.8); ctx.lineTo(s, s * 0.8);
    ctx.moveTo(s, -s * 0.8); ctx.lineTo(-s, s * 0.8);
  });
}
function paintBarrel(ctx, el) {
  const s = el.s;
  ctx.beginPath();
  ctx.moveTo(-s * 0.72, -s * 0.95);
  ctx.quadraticCurveTo(-s * 1.02, 0, -s * 0.72, s * 0.95);
  ctx.lineTo(s * 0.72, s * 0.95);
  ctx.quadraticCurveTo(s * 1.02, 0, s * 0.72, -s * 0.95);
  ctx.closePath(); ctx.fillStyle = el.c; ctx.fill(); outline(ctx, 2);
  ellipse(ctx, 0, -s * 0.95, s * 0.72, s * 0.2, '#c99a5f');
  stroke(ctx, '#4a3a2b', 3.4, () => {
    ctx.moveTo(-s * 0.92, -s * 0.42); ctx.quadraticCurveTo(0, -s * 0.3, s * 0.92, -s * 0.42);
    ctx.moveTo(-s * 0.92, s * 0.42); ctx.quadraticCurveTo(0, s * 0.54, s * 0.92, s * 0.42);
  });
}
function paintJar(ctx, el) {
  const s = el.s;
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -s * 0.95);
  ctx.lineTo(s * 0.34, -s * 0.95);
  ctx.quadraticCurveTo(s * 0.4, -s * 0.55, s * 0.78, -s * 0.15);
  ctx.quadraticCurveTo(s * 0.95, s * 0.55, s * 0.45, s * 0.92);
  ctx.lineTo(-s * 0.45, s * 0.92);
  ctx.quadraticCurveTo(-s * 0.95, s * 0.55, -s * 0.78, -s * 0.15);
  ctx.quadraticCurveTo(-s * 0.4, -s * 0.55, -s * 0.34, -s * 0.95);
  ctx.closePath(); ctx.fillStyle = el.c; ctx.fill(); outline(ctx, 2);
  ellipse(ctx, 0, -s * 0.95, s * 0.36, s * 0.13, '#4a2c20');
  stroke(ctx, el.c2 || '#ffd76e', s * 0.16, () => {
    ctx.moveTo(-s * 0.82, s * 0.18); ctx.quadraticCurveTo(0, s * 0.42, s * 0.82, s * 0.18);
  });
  ellipse(ctx, -s * 0.4, s * 0.05, s * 0.16, s * 0.42, 'rgba(255,255,255,0.28)');
}
function paintBasket(ctx, el) {
  const s = el.s, n = el.n || 4;
  for (let i = 0; i < n; i++) {
    const px = -s * 0.62 + i * (s * 1.24 / Math.max(1, n - 1));
    circle(ctx, px, -s * 0.42 - (i % 2) * s * 0.14, s * 0.27, el.c2 || '#e8483f');
    circle(ctx, px - s * 0.08, -s * 0.52 - (i % 2) * s * 0.14, s * 0.08, 'rgba(255,255,255,0.55)');
  }
  poly(ctx, [[-s * 0.95, -s * 0.25], [s * 0.95, -s * 0.25], [s * 0.68, s * 0.85], [-s * 0.68, s * 0.85]], el.c);
  stroke(ctx, 'rgba(0,0,0,0.25)', 2.2, () => {
    ctx.moveTo(-s * 0.86, s * 0.12); ctx.lineTo(s * 0.86, s * 0.12);
    ctx.moveTo(-s * 0.76, s * 0.5); ctx.lineTo(s * 0.76, s * 0.5);
    [-0.45, 0, 0.45].forEach((k) => { ctx.moveTo(k * s * 1.4, -s * 0.25); ctx.lineTo(k * s, s * 0.85); });
  });
  rrect(ctx, -s, -s * 0.38, s * 2, s * 0.2, 3, '#8a5a33');
}
function paintDrum(ctx, el) {
  const s = el.s;
  rrect(ctx, -s * 0.85, -s * 0.55, s * 1.7, s * 1.35, 4, el.c); outline(ctx, 2);
  ellipse(ctx, 0, -s * 0.55, s * 0.85, s * 0.26, el.c2 || '#fff1d6'); outline(ctx, 2);
  stroke(ctx, el.c2 || '#fff1d6', 2.6, () => {
    ctx.moveTo(-s * 0.85, -s * 0.3);
    for (let i = 1; i <= 4; i++) ctx.lineTo(-s * 0.85 + i * s * 0.425, i % 2 ? s * 0.55 : -s * 0.3);
  });
}
function paintUmbrella(ctx, el) {
  const s = el.s;
  stroke(ctx, '#6b4a2b', 3.4, () => {
    ctx.moveTo(s * 0.18, s * 1.15); ctx.lineTo(-s * 0.05, -s * 0.55);
  });
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 1.25, s * 0.78, 0, Math.PI, 0);
  ctx.closePath(); ctx.clip();
  const off = el.flip ? s * 0.21 : 0;
  for (let i = -4; i < 5; i++)
    rect(ctx, i * s * 0.42 + off, -s * 1.4, s * 0.42, s, i % 2 ? el.c : el.c2);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.5, s * 1.25, s * 0.78, 0, Math.PI, 0);
  ctx.closePath(); outline(ctx, 2);
  circle(ctx, 0, -s * 1.34, s * 0.1, '#ffd76e');
}
function paintSmoke(ctx, el) {
  const s = el.s, n = el.n || 3;
  ctx.save(); ctx.globalAlpha = 0.75;
  for (let i = 0; i < n; i++)
    circle(ctx, i * s * 0.55, -i * s * 0.62, s * (0.42 + i * 0.16), el.c);
  ctx.restore();
}
function paintSnowman(ctx, el) {
  const s = el.s;
  stroke(ctx, '#7a4a2b', 3, () => {
    ctx.moveTo(-s * 0.55, -s * 0.1); ctx.lineTo(-s * 1.15, -s * 0.55);
    ctx.moveTo(s * 0.55, -s * 0.1); ctx.lineTo(s * 1.15, -s * 0.7);
  });
  circle(ctx, 0, s * 0.62, s * 0.72, el.c); outline(ctx);
  circle(ctx, 0, -s * 0.28, s * 0.52, el.c); outline(ctx);
  circle(ctx, 0, -s * 0.98, s * 0.4, el.c); outline(ctx);
  rrect(ctx, -s * 0.46, -s * 0.72, s * 0.92, s * 0.24, s * 0.1, el.c2 || '#d94f4f');
  rect(ctx, s * 0.18, -s * 0.5, s * 0.24, s * 0.55, el.c2 || '#d94f4f');
  circle(ctx, -s * 0.14, -s * 1.06, s * 0.055, '#26304a');
  circle(ctx, s * 0.14, -s * 1.06, s * 0.055, '#26304a');
  poly(ctx, [[0, -s * 0.94], [s * 0.5, -s * 0.86], [0, -s * 0.8]], '#e8734a');
  circle(ctx, 0, -s * 0.2, s * 0.06, '#26304a');
  circle(ctx, 0, s * 0.08, s * 0.06, '#26304a');
}

// --- creatures --------------------------------------------------------
function paintCat(ctx, el) {
  const s = el.s;
  stroke(ctx, el.c, s * 0.22, () => {
    ctx.moveTo(-s * 0.5, s * 0.75);
    ctx.quadraticCurveTo(-s * 1.25, s * 0.7, -s * 1.05, -s * 0.15);
  });
  ellipse(ctx, 0, s * 0.35, s * 0.62, s * 0.68, el.c);
  circle(ctx, s * 0.08, -s * 0.55, s * 0.46, el.c);
  poly(ctx, [[-s * 0.32, -s * 0.82], [-s * 0.3, -s * 1.28], [s * 0.02, -s * 0.95]], el.c);
  poly(ctx, [[s * 0.18, -s * 0.95], [s * 0.48, -s * 1.26], [s * 0.5, -s * 0.8]], el.c);
  circle(ctx, -s * 0.08, -s * 0.58, s * 0.07, el.c2 || '#ffd76e');
  circle(ctx, s * 0.26, -s * 0.58, s * 0.07, el.c2 || '#ffd76e');
  ellipse(ctx, s * 0.3, s * 0.92, s * 0.34, s * 0.14, el.c);
}
function paintPerson(ctx, el) {
  const s = el.s;
  rect(ctx, -s * 0.3, s * 0.55, s * 0.22, s * 0.55, '#33415e');
  rect(ctx, s * 0.1, s * 0.55, s * 0.22, s * 0.55, '#2b3850');
  poly(ctx, [[-s * 0.48, s * 0.68], [-s * 0.34, -s * 0.42], [s * 0.34, -s * 0.42], [s * 0.48, s * 0.68]], el.c);
  rect(ctx, -s * 0.42, s * 0.12, s * 0.84, s * 0.14, 'rgba(0,0,0,0.25)');
  stroke(ctx, el.c, s * 0.2, () => {
    ctx.moveTo(s * 0.36, -s * 0.3);
    ctx.quadraticCurveTo(s * 0.72, s * 0.1, s * 0.62, s * 0.48);
  });
  circle(ctx, 0, -s * 0.72, s * 0.34, el.c2 || '#f2c49b');
  ctx.beginPath(); ctx.ellipse(0, -s * 0.92, s * 0.42, s * 0.2, 0, Math.PI, 0);
  ctx.closePath(); ctx.fillStyle = '#5a3d2b'; ctx.fill();
  ellipse(ctx, 0, -s * 0.9, s * 0.52, s * 0.1, '#5a3d2b');
}
function paintCamel(ctx, el) {
  const s = el.s;
  stroke(ctx, el.c, s * 0.17, () => {
    [-0.62, -0.38, 0.42, 0.66].forEach((k) => {
      ctx.moveTo(k * s, s * 0.28); ctx.lineTo(k * s * 1.04, s * 1.05);
    });
  });
  stroke(ctx, el.c, s * 0.13, () => {
    ctx.moveTo(-s * 0.88, -s * 0.28);
    ctx.quadraticCurveTo(-s * 1.12, s * 0.2, -s * 1.02, s * 0.62);
  });
  ellipse(ctx, 0, 0, s * 0.95, s * 0.52, el.c); outline(ctx);
  ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.5, s * 0.42, s * 0.34, 0, Math.PI, 0);
  ctx.closePath(); ctx.fillStyle = el.c; ctx.fill();
  stroke(ctx, el.c, s * 0.34, () => {
    ctx.moveTo(s * 0.72, -s * 0.22);
    ctx.quadraticCurveTo(s * 1.05, -s * 0.72, s * 1.02, -s * 1.08);
  });
  ellipse(ctx, s * 1.18, -s * 1.14, s * 0.3, s * 0.19, el.c);
  poly(ctx, [[s * 0.92, -s * 1.24], [s * 0.98, -s * 1.48], [s * 1.1, -s * 1.26]], el.c);
  circle(ctx, s * 1.14, -s * 1.18, s * 0.05, '#26304a');
  rrect(ctx, -s * 0.42, -s * 0.86, s * 0.72, s * 0.52, 4, el.c2 || '#a63d40');
  stroke(ctx, '#ffd76e', 2.4, () => {
    ctx.moveTo(-s * 0.42, -s * 0.6); ctx.lineTo(s * 0.3, -s * 0.6);
  });
  circle(ctx, -s * 0.06, -s * 0.6, s * 0.09, '#ffd76e');
}

const PAINTERS = {
  sun: paintSun, moon: paintMoon, star: paintStar, cloud: paintCloud,
  bird: paintBird, balloon: paintBalloon, kite: paintKite,
  mountain: paintMountain, hill: paintHill, dune: paintDune,
  skyline: paintSkyline, pond: paintPond, stones: paintStones, rug: paintRug,
  pine: paintPine, tree: paintTree, palm: paintPalm, cactus: paintCactus,
  bush: paintBush, flower: paintFlower, grass: paintGrass, reed: paintReed,
  mushroom: paintMushroom, rock: paintRock,
  house: paintHouse, tower: paintTower, tent: paintTent, stall: paintStall,
  well: paintWell, lantern: paintLantern, lamp: paintLamp,
  banner: paintBanner, lights: paintLights, flag: paintFlag, sign: paintSign,
  fence: paintFence, crate: paintCrate, barrel: paintBarrel, jar: paintJar,
  basket: paintBasket, drum: paintDrum, umbrella: paintUmbrella,
  smoke: paintSmoke, snowman: paintSnowman,
  cat: paintCat, person: paintPerson, camel: paintCamel,
};

/** Paint one whole postcard panel into a w×h box at the origin. */
export function paintScene(ctx, scene, elements, w, h) {
  const k = w / PANEL_W;
  ctx.save();
  ctx.scale(k, h / PANEL_H);
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(0.55, scene.sky[1]);
  sky.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const ground = ctx.createLinearGradient(0, scene.groundY, 0, PANEL_H);
  ground.addColorStop(0, scene.ground[0]);
  ground.addColorStop(1, scene.ground[1]);
  ctx.beginPath();
  ctx.moveTo(0, scene.groundY + 14);
  ctx.quadraticCurveTo(PANEL_W / 2, scene.groundY - 16, PANEL_W, scene.groundY + 10);
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath();
  ctx.fillStyle = ground; ctx.fill();
  const ordered = elements.slice().sort((a, b) => (a.layer || 0) - (b.layer || 0));
  for (const el of ordered) {
    const painter = PAINTERS[el.kind];
    if (!painter) continue;
    ctx.save();
    ctx.translate(el.x, el.y);
    if (el.flip) ctx.scale(-1, 1);
    painter(ctx, el);
    ctx.restore();
  }
  // gentle postcard vignette
  const v = ctx.createRadialGradient(280, 200, 240, 280, 210, 460);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,12,40,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}
