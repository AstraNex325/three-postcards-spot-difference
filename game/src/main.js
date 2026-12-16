// Three Postcards — spot-the-difference across three scenes.
// Boot, level flow and the game state machine live here; painting,
// difference picking, input, HUD and sound each have their own module.

import { makeRng } from './rng.js';
import { alpineScene } from './scene-alpine.js';
import { marketScene } from './scene-market.js';
import { oasisScene } from './scene-oasis.js';
import { paintScene, PANEL_W, PANEL_H } from './paint.js';
import { LEVELS, buildDifferences, hitTest } from './differences.js';
import { createInput } from './input.js';
import { createHud } from './hud.js';
import { sfx } from './audio.js';

const SCENES = [alpineScene, marketScene, oasisScene];
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const fixedSeed = params.get('seed');

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = {
  phase: 'ready', // ready | playing | levelDone | final | timeUp
  levelIndex: 0,
  scene: SCENES[0],
  base: [], right: [], diffs: [],
  foundCount: 0, score: 0, streak: 0,
  hits: 0, misses: 0, totalHits: 0, totalMisses: 0,
  hintsLeft: 3, timeLeft: 180, timeTotal: 180,
  elapsedTotal: 0, finishedAll: false,
  baseSeed: fixedSeed || String(Math.floor(Math.random() * 1e9)),
};
let hintPulse = null; // {diff, until}
let missMarks = []; // {panel, x, y, at}
let shakeUntil = 0;
let lastTickSecond = -1;

const hud = createHud({ onHint: useHint, onOverlayButton });
const input = createInput(canvas, {
  geometry,
  onMark: mark,
  onHover: () => {},
});

/** Panel rectangles in canvas CSS pixels; one source of truth. */
function geometry() {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  const gap = 30;
  let w = (W - 44 - gap) / 2;
  let h = w * (PANEL_H / PANEL_W);
  if (h > H - 18) { h = H - 18; w = h * (PANEL_W / PANEL_H); }
  const x0 = (W - (w * 2 + gap)) / 2;
  const y = (H - h) / 2;
  return { W, H, panels: [{ x: x0, y, w, h }, { x: x0 + w + gap, y, w, h }] };
}

function setupLevel(index) {
  const scene = SCENES[index];
  const rng = makeRng(`${scene.id}-${state.baseSeed}`);
  const base = scene.build(rng);
  base.forEach((el, i) => { el.id = i; });
  const { right, diffs } = buildDifferences(scene, base, index, rng);
  Object.assign(state, {
    levelIndex: index, scene, base, right, diffs,
    foundCount: 0, streak: 0, hits: 0, misses: 0,
    hintsLeft: LEVELS[index].hints,
    timeLeft: LEVELS[index].seconds,
    timeTotal: LEVELS[index].seconds,
    finishedAll: false,
  });
  hintPulse = null;
  missMarks = [];
  lastTickSecond = -1;
  statusEl.textContent =
    `Postcard ${index + 1}: ${scene.name}. Find ${diffs.length} differences.`;
}

function startLevel(index) {
  setupLevel(index);
  state.phase = 'playing';
  hud.hideOverlay();
  hud.say(`${state.scene.name} — find ${state.diffs.length} differences!`, 2400);
}

function restartAll() {
  if (!fixedSeed) state.baseSeed = String(Math.floor(Math.random() * 1e9));
  state.score = 0;
  state.totalHits = 0;
  state.totalMisses = 0;
  state.elapsedTotal = 0;
  startLevel(0);
}

function accuracy(hits, misses) {
  return hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);
}

function mark(panel, x, y) {
  if (state.phase !== 'playing') return;
  const diff = hitTest(state.diffs, x, y);
  const now = performance.now();
  if (diff) {
    diff.found = true;
    diff.foundAt = now;
    state.foundCount++;
    state.hits++; state.totalHits++;
    state.streak++;
    const points = 100 + (state.streak - 1) * 15;
    state.score += points;
    if (hintPulse && hintPulse.diff === diff) hintPulse = null;
    sfx.found(state.streak);
    const left = state.diffs.length - state.foundCount;
    hud.say(left ? `Found — ${diff.label}! +${points} · ${left} to go`
      : `Found — ${diff.label}! +${points}`);
    statusEl.textContent = `${state.foundCount} of ${state.diffs.length} found.`;
    if (left === 0) finishLevel();
  } else {
    state.misses++; state.totalMisses++;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    missMarks.push({ panel, x, y, at: now });
    shakeUntil = now + 320;
    sfx.miss();
    hud.say('Not there — minus 5 seconds');
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = state.diffs.filter((d) => !d.found);
  if (!unfound.length) return;
  const rng = makeRng(`hint-${state.baseSeed}-${state.foundCount}-${state.hintsLeft}`);
  hintPulse = { diff: rng.pick(unfound), until: performance.now() + 2800 };
  state.hintsLeft--;
  state.timeLeft = Math.max(1, state.timeLeft - 10);
  sfx.hint();
  hud.say('Hint ring cast — minus 10 seconds');
}

function finishLevel() {
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  state.elapsedTotal += state.timeTotal - state.timeLeft;
  const used = Math.round(state.timeTotal - state.timeLeft);
  const stats = `<div class="stats">
      <div><b>${Math.floor(used / 60)}:${String(used % 60).padStart(2, '0')}</b><span>Time</span></div>
      <div><b>${accuracy(state.hits, state.misses)}%</b><span>Accuracy</span></div>
      <div><b>+${bonus}</b><span>Time bonus</span></div>
      <div><b>${state.score.toLocaleString('en-US')}</b><span>Score</span></div>
    </div>`;
  if (state.levelIndex < 2) {
    state.phase = 'levelDone';
    if (!shotMode) sfx.levelWin();
    hud.showOverlay({
      title: `Postcard ${state.levelIndex + 1} complete!`,
      body: `<p>Every change on the ${state.scene.name} card is circled.</p>${stats}
        <p>Next stamp: <b>${SCENES[state.levelIndex + 1].name}</b> — ${
          LEVELS[state.levelIndex + 1].count} subtler differences.</p>`,
      primary: 'Next postcard',
      secondary: 'Restart all',
    });
  } else {
    state.phase = 'final';
    state.finishedAll = true;
    if (!shotMode) sfx.finalWin();
    const totalUsed = Math.round(state.elapsedTotal);
    hud.showOverlay({
      title: 'All three postcards stamped!',
      body: `<p>Alpine dawn, lantern night and oasis noon — every
        difference found.</p>
        <div class="stats">
          <div><b>${Math.floor(totalUsed / 60)}:${String(totalUsed % 60).padStart(2, '0')}</b><span>Total time</span></div>
          <div><b>${accuracy(state.totalHits, state.totalMisses)}%</b><span>Accuracy</span></div>
          <div><b>${state.score.toLocaleString('en-US')}</b><span>Final score</span></div>
        </div>`,
      primary: 'Play again',
      secondary: '',
    });
  }
}

function timeUp() {
  state.phase = 'timeUp';
  if (!shotMode) sfx.timeUp();
  const left = state.diffs.length - state.foundCount;
  hud.showOverlay({
    title: 'Out of time!',
    body: `<p>${left} difference${left === 1 ? '' : 's'} still hide on the
      ${state.scene.name} card. The postcards reshuffle on a fresh start;
      retrying keeps this exact puzzle.</p>`,
    primary: 'Retry this postcard',
    secondary: 'Restart all',
  });
}

function onOverlayButton(which) {
  if (which === 'secondary') { restartAll(); return; }
  if (state.phase === 'ready') startLevel(0);
  else if (state.phase === 'levelDone') startLevel(state.levelIndex + 1);
  else if (state.phase === 'timeUp') {
    const index = state.levelIndex;
    setupLevel(index);
    state.phase = 'playing';
    hud.hideOverlay();
  } else if (state.phase === 'final') restartAll();
}

// --- painting the stage -------------------------------------------------
function roundedPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawPanel(panel, elements, label, now) {
  const { x, y, w, h } = panel;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  roundedPath(x - 7, y - 7, w + 14, h + 14, 16);
  ctx.fillStyle = '#fff8ea';
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundedPath(x, y, w, h, 10);
  ctx.clip();
  ctx.translate(x, y);
  paintScene(ctx, state.scene, elements, w, h);
  const k = w / PANEL_W;
  ctx.scale(k, k);
  drawMarks(now);
  ctx.restore();
  // corner label chip
  ctx.save();
  ctx.font = '700 12px "Avenir Next", system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  roundedPath(x + 12, y + 12, tw + 22, 25, 999);
  ctx.fillStyle = 'rgba(23,20,43,0.72)';
  ctx.fill();
  ctx.fillStyle = '#fff3da';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 23, y + 25);
  ctx.restore();
}

/** Rings, hint pulse, miss marks — drawn in panel space on both panels. */
function drawMarks(now) {
  for (const d of state.diffs) {
    if (!d.found) continue;
    const age = Math.min(1, (now - (d.foundAt || 0)) / 260);
    const pop = 1 + (1 - age) * 0.55;
    const r = Math.max(21, d.r * 0.74) * pop;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2fae4e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#2fae4e'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + r * 0.72 - 4.5, d.y - r * 0.72);
    ctx.lineTo(d.x + r * 0.72 - 1.2, d.y - r * 0.72 + 3.6);
    ctx.lineTo(d.x + r * 0.72 + 4.8, d.y - r * 0.72 - 3.8);
    ctx.stroke();
  }
  if (hintPulse && now < hintPulse.until) {
    const phase = shotMode ? 0.45 : ((now % 900) / 900);
    const d = hintPulse.diff;
    for (let i = 0; i < 2; i++) {
      const p = (phase + i * 0.5) % 1;
      ctx.beginPath(); ctx.arc(d.x, d.y, 16 + p * 34, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 190, 60, ${0.95 * (1 - p)})`;
      ctx.lineWidth = 5 - p * 2.5;
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(d.x, d.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,190,60,0.9)'; ctx.fill();
  }
}

function drawCrosshairAndHover(g) {
  const drawAt = (panelIndex, x, y, color, r) => {
    const p = g.panels[panelIndex];
    const cx = p.x + (x / PANEL_W) * p.w;
    const cy = p.y + (y / PANEL_H) * p.h;
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r - 9, cy); ctx.lineTo(cx - r + 6, cy);
    ctx.moveTo(cx + r - 6, cy); ctx.lineTo(cx + r + 9, cy);
    ctx.moveTo(cx, cy - r - 9); ctx.lineTo(cx, cy - r + 6);
    ctx.moveTo(cx, cy + r - 6); ctx.lineTo(cx, cy + r + 9);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  };
  if (input.hover && state.phase === 'playing' && !input.crosshair.visible)
    drawAt(input.hover.panel, input.hover.x, input.hover.y, 'rgba(255,255,255,0.55)', 17);
  if (input.crosshair.visible)
    drawAt(input.crosshair.panel, input.crosshair.x, input.crosshair.y, '#ffd76e', 21);
  // fading red X where a wrong click landed
  const now = performance.now();
  missMarks = missMarks.filter((m) => now - m.at < 650);
  for (const m of missMarks) {
    const p = g.panels[m.panel];
    const cx = p.x + (m.x / PANEL_W) * p.w;
    const cy = p.y + (m.y / PANEL_H) * p.h;
    const a = 1 - (now - m.at) / 650;
    ctx.save();
    ctx.strokeStyle = `rgba(232,72,63,${a})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
    ctx.stroke();
    ctx.restore();
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  if (now < shakeUntil) {
    const t = (shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 6 * t, 0);
  }
  const g = geometry();
  drawPanel(g.panels[0], state.base, 'ORIGINAL', now);
  drawPanel(g.panels[1], state.right, 'SPOT THE CHANGES', now);
  drawCrosshairAndHover(g);
  hud.update(state);
}

// --- timer --------------------------------------------------------------
let lastFrameAt = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.min(0.25, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  if (state.phase !== 'playing' || shotMode || document.hidden) return;
  state.timeLeft -= dt;
  const secs = Math.ceil(state.timeLeft);
  if (secs <= 10 && secs > 0 && secs !== lastTickSecond) {
    lastTickSecond = secs;
    sfx.tick();
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    timeUp();
  }
}, 100);

// --- screenshot presets (?shot=1..4, fixed seed) ------------------------
function pickSpread(count) {
  const sorted = state.diffs.slice().sort((a, b) => a.x - b.x);
  const picked = [];
  for (let i = 0; i < count; i++)
    picked.push(sorted[Math.floor(((i + 0.5) / count) * sorted.length)]);
  return picked;
}

function applyShot(shot) {
  const presets = {
    1: { level: 0, found: 4, timeLeft: 112, score: 460, streak: 3 },
    2: { level: 1, found: 5, timeLeft: 128, score: 1180, streak: 2 },
    3: { level: 2, found: 6, timeLeft: 151, score: 2140, streak: 4 },
    4: { level: 2, found: 14, timeLeft: 47, score: 3260, streak: 6 },
  };
  const preset = presets[shot] || presets[1];
  if (!fixedSeed) state.baseSeed = 'postcards-1216';
  setupLevel(preset.level);
  state.phase = 'playing';
  for (const d of pickSpread(Math.min(preset.found, state.diffs.length))) {
    d.found = true;
    d.foundAt = performance.now() - 10000;
    state.foundCount++;
  }
  state.hits = state.foundCount;
  state.misses = shot === 4 ? 3 : 1;
  state.totalHits = [4, 13, 25, 33][shot - 1] || state.foundCount;
  state.totalMisses = shot === 4 ? 5 : 2;
  state.timeLeft = preset.timeLeft;
  state.score = preset.score;
  state.streak = preset.streak;
  if (shot === 2) {
    state.hintsLeft = 2;
    const target = state.diffs.find((d) => !d.found);
    hintPulse = { diff: target, until: Infinity };
    input.parkCrosshair(1,
      target.x + (target.x > 280 ? -92 : 92),
      Math.max(52, target.y - 78));
    hud.say('Hint ring cast — minus 10 seconds', 60000);
  }
  if (shot === 1) hud.say('Found — a colour changed! +130 · 4 to go', 60000);
  if (shot === 3) hud.say('Found — a count changed! +145 · 8 to go', 60000);
  if (shot === 4) {
    state.elapsedTotal = 180 - 112 + 210 - 128; // finishLevel adds postcard 3
    finishLevel();
  }
}

// --- boot ---------------------------------------------------------------
if (shotMode) {
  applyShot(Number(shotMode));
} else {
  setupLevel(0);
  hud.showOverlay({
    title: 'Three Postcards',
    body: `<p>Three places, two copies of each postcard, and a handful of
      sneaky changes hiding in the right-hand picture.</p>
      <p><b>Alpine Village</b> at dawn (8 changes) ·
      <b>Night Market</b> under lanterns (11) ·
      <b>Desert Oasis</b> at noon (14, subtle!).</p>
      <p>Click either picture to circle a change. Wrong clicks cost
      5 seconds; hints ring the neighbourhood for 10.</p>`,
    primary: 'Start postcard 1',
    secondary: '',
  });
}
requestAnimationFrame(frame);

// Small read-only summary for automated smoke tests.
window.__postcards = () => ({
  phase: state.phase,
  level: state.levelIndex + 1,
  scene: state.scene.id,
  total: state.diffs.length,
  found: state.foundCount,
  remaining: state.diffs.filter((d) => !d.found).length,
  kinds: state.diffs.map((d) => d.kind),
  elements: state.base.length,
  score: state.score,
});
