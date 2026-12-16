// Lantern Ledger — a spot-the-difference picture book.
// Two near-identical paintings side by side; click (or steer the brass
// crosshair with the keyboard) every place where the right painting
// quietly disagrees with the left. Four scenes, seven differences each.

import { SCENES } from './scenes.js';
import { roundedPanel, ringCircle, filledCircle, labelText } from './paint.js';
import { foundChime, missThud, hintSparkle, sceneFanfare, setMuted, isMuted } from './sound.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_W = 596;
const PANEL_H = 500;
const PANEL_Y = 104;
const LEFT_X = 24;
const RIGHT_X = 660;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const query = new URLSearchParams(location.search);
const shotMode = query.get('shot');

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintUntil: 0,
  hintSpot: null,
  loupeOn: false,
  paused: false,
  finished: false,
  sceneDoneAt: 0,
  startedAt: performance.now(),
  pausedTotal: 0,
  pauseStartedAt: 0,
  message: 'Find the 7 differences. Click either painting.',
  crosshair: { x: 298, y: 250, panel: 1, visible: false },
  pointer: null,
  missMarks: [],
  foundBursts: [],
};

function currentScene() { return SCENES[state.sceneIndex]; }
function remaining() { return currentScene().differences.length - state.found.size; }

function elapsedSeconds(now) {
  const pausedExtra = state.paused ? now - state.pauseStartedAt : 0;
  return Math.max(0, Math.floor((now - state.startedAt - state.pausedTotal - pausedExtra) / 1000));
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function announce(text) {
  state.message = text;
  statusLine.textContent = text;
}

function startScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.hintsLeft = 3;
  state.hintSpot = null;
  state.missMarks = [];
  state.foundBursts = [];
  state.finished = false;
  state.sceneDoneAt = 0;
  if (!keepScore) {
    state.score = 0;
    state.streak = 0;
    state.mistakes = 0;
    state.startedAt = performance.now();
    state.pausedTotal = 0;
  }
  announce(`${currentScene().name}: find the 7 differences.`);
}

function guessAt(panelX, panelY) {
  if (state.paused || state.finished || state.sceneDoneAt) return;
  const scene = currentScene();
  const hit = scene.differences.find(
    (diff) => !state.found.has(diff.id) && Math.hypot(diff.x - panelX, diff.y - panelY) <= diff.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    const gained = 100 + Math.min(state.streak - 1, 5) * 20;
    state.score += gained;
    state.foundBursts.push({ x: hit.x, y: hit.y, at: performance.now() });
    foundChime(state.streak);
    if (remaining() === 0) {
      state.sceneDoneAt = performance.now();
      sceneFanfare();
      announce(state.sceneIndex === SCENES.length - 1
        ? 'Every painting solved!'
        : `${scene.name} complete! Next painting coming up.`);
    } else {
      announce(`Found: ${hit.label}. ${remaining()} to go. +${gained}`);
    }
  } else {
    state.streak = 0;
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 25);
    state.missMarks.push({ x: panelX, y: panelY, at: performance.now() });
    missThud();
    announce(`Not there — the paintings agree. ${remaining()} still hiding. -25`);
  }
}

function useHint() {
  if (state.paused || state.finished || state.sceneDoneAt) return;
  const unfound = currentScene().differences.filter((diff) => !state.found.has(diff.id));
  if (!unfound.length) return;
  if (state.hintsLeft <= 0) {
    announce('No hints left in this painting. Trust your eyes.');
    return;
  }
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintSpot = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2200;
  hintSparkle();
  announce(`Hint: watch the pulsing ring. ${state.hintsLeft} hints left. -50`);
}

function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  if (state.paused) state.pauseStartedAt = performance.now();
  else state.pausedTotal += performance.now() - state.pauseStartedAt;
  announce(state.paused ? 'Paused. Press P to keep looking.' : 'Back to the paintings.');
}

// ---- painting the frame -------------------------------------------------

function paintPanel(panelX, changedIds, now) {
  ctx.save();
  ctx.translate(panelX, PANEL_Y);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14);
  ctx.clip();
  currentScene().paint(ctx, changedIds);
  // Found markers: brass rings mirrored on both paintings.
  for (const diff of currentScene().differences) {
    if (!state.found.has(diff.id)) continue;
    ringCircle(ctx, diff.x, diff.y, diff.r * 0.72, '#ffffff', 7);
    ringCircle(ctx, diff.x, diff.y, diff.r * 0.72, '#e8a13a', 3.5);
    filledCircle(ctx, diff.x + diff.r * 0.72, diff.y - diff.r * 0.72, 11, '#2e7d6b');
    labelText(ctx, '✓', diff.x + diff.r * 0.72, diff.y - diff.r * 0.72 + 1, 14, '#ffffff');
  }
  for (const burst of state.foundBursts) {
    const age = (now - burst.at) / 600;
    if (age < 1) ringCircle(ctx, burst.x, burst.y, 18 + age * 46, `rgba(255,209,102,${1 - age})`, 4);
  }
  for (const miss of state.missMarks) {
    const age = (now - miss.at) / 900;
    if (age >= 1) continue;
    ctx.strokeStyle = `rgba(214,69,65,${1 - age})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(miss.x - 13, miss.y - 13); ctx.lineTo(miss.x + 13, miss.y + 13);
    ctx.moveTo(miss.x + 13, miss.y - 13); ctx.lineTo(miss.x - 13, miss.y + 13);
    ctx.stroke();
  }
  if (state.hintSpot && now < state.hintUntil) {
    const pulse = 30 + Math.sin(now / 130) * 9;
    ringCircle(ctx, state.hintSpot.x, state.hintSpot.y, pulse, '#ff5d8f', 6);
    ringCircle(ctx, state.hintSpot.x, state.hintSpot.y, pulse + 12, 'rgba(255,93,143,.45)', 3);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function paintLoupe(now) {
  if (!state.loupeOn || !state.pointer) return;
  const { viewX, viewY, panelX, panelY, panel } = state.pointer;
  if (panelX === null) return;
  const radius = 92;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(viewX, viewY, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#f7ecd4';
  ctx.fillRect(viewX - radius, viewY - radius, radius * 2, radius * 2);
  ctx.translate(viewX - panelX * zoom, viewY - panelY * zoom);
  ctx.scale(zoom, zoom);
  const changed = panel === 1
    ? new Set(currentScene().differences.map((diff) => diff.id))
    : new Set();
  currentScene().paint(ctx, changed);
  ctx.restore();
  ringCircle(ctx, viewX, viewY, radius, '#8a6544', 7);
  ringCircle(ctx, viewX, viewY, radius - 6, '#e8c766', 2.5);
  ctx.beginPath();
  ctx.moveTo(viewX + radius * 0.72, viewY + radius * 0.72);
  ctx.lineTo(viewX + radius * 1.12, viewY + radius * 1.12);
  ctx.strokeStyle = '#8a6544';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke();
  void now;
}

const BUTTONS = [
  { id: 'hint', label: '💡 Hint (H)', x: 806, y: 632, w: 132, h: 46 },
  { id: 'loupe', label: '🔍 Loupe (L)', x: 950, y: 632, w: 146, h: 46 },
  { id: 'pause', label: '⏸ Pause (P)', x: 1108, y: 632, w: 146, h: 46 },
];

function paintFrame(now) {
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#2e2138';
  ctx.fillRect(0, 0, VIEW_W, 92);
  ctx.fillRect(0, 616, VIEW_W, VIEW_H - 616);

  labelText(ctx, '🏮 Lantern Ledger', 24, 34, 34, '#ffe9b8', 'left');
  labelText(ctx, `Scene ${state.sceneIndex + 1}/4 · ${currentScene().name}`, 24, 70, 19, '#cbb8dd', 'left', 400);

  // The big remaining counter: readable even in a thumbnail.
  roundedPanel(ctx, 512, 10, 256, 74, 16, '#3c2a52');
  labelText(ctx, `${remaining()} LEFT`, 640, 38, 40, remaining() === 0 ? '#7fd1c0' : '#ffd166');
  labelText(ctx, `${state.found.size} of 7 found`, 640, 68, 17, '#e8dcf5', 'center', 400);

  labelText(ctx, `Score ${state.score}`, 1256, 30, 26, '#ffe9b8', 'right');
  labelText(ctx, `⏱ ${formatClock(elapsedSeconds(now))}   ✗ ${state.mistakes}   💡 ${state.hintsLeft}`,
    1256, 64, 19, '#cbb8dd', 'right', 400);

  const allIds = new Set(currentScene().differences.map((diff) => diff.id));
  paintPanel(LEFT_X, new Set(), now);
  paintPanel(RIGHT_X, allIds, now);
  labelText(ctx, 'ORIGINAL', LEFT_X + PANEL_W / 2, PANEL_Y - 12, 15, '#9d8ab5');
  labelText(ctx, 'THE COPY — WHAT CHANGED?', RIGHT_X + PANEL_W / 2, PANEL_Y - 12, 15, '#ffd166');

  // Keyboard crosshair, mirrored on the twin painting.
  if (state.crosshair.visible && !state.paused) {
    for (const panelX of [LEFT_X, RIGHT_X]) {
      const cx = panelX + state.crosshair.x;
      const cy = PANEL_Y + state.crosshair.y;
      ringCircle(ctx, cx, cy, 24, '#ffffff', 5);
      ringCircle(ctx, cx, cy, 24, '#ff5d8f', 2.5);
      ctx.strokeStyle = '#ff5d8f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy); ctx.lineTo(cx - 14, cy);
      ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 34, cy);
      ctx.moveTo(cx, cy - 34); ctx.lineTo(cx, cy - 14);
      ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 34);
      ctx.stroke();
    }
  }

  // Progress pips and the running message.
  for (let pip = 0; pip < 7; pip++) {
    filledCircle(ctx, 44 + pip * 34, 642, 12, pip < state.found.size ? '#2e7d6b' : '#4a3a5e');
    if (pip < state.found.size) labelText(ctx, '✓', 44 + pip * 34, 643, 14, '#ffffff');
  }
  labelText(ctx, state.message, 24, 684, 20, '#f2e8ff', 'left', 400);

  for (const button of BUTTONS) {
    const active = (button.id === 'loupe' && state.loupeOn) || (button.id === 'pause' && state.paused);
    roundedPanel(ctx, button.x, button.y, button.w, button.h, 12, active ? '#7a4a8c' : '#3c2a52');
    labelText(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + 1, 18, '#ffe9b8');
  }

  paintLoupe(now);

  if (state.paused) {
    ctx.fillStyle = 'rgba(20,12,30,.72)';
    ctx.fillRect(0, 92, VIEW_W, 524);
    labelText(ctx, '⏸ Paused', 640, 330, 54, '#ffe9b8');
    labelText(ctx, 'Press P or the Pause button to keep looking.', 640, 382, 22, '#e8dcf5', 'center', 400);
  }

  if (state.sceneDoneAt && state.sceneIndex < SCENES.length - 1) {
    const wait = Math.max(0, 3 - Math.floor((now - state.sceneDoneAt) / 1000));
    roundedPanel(ctx, 440, 300, 400, 118, 20, 'rgba(46,33,56,.94)');
    labelText(ctx, '🎉 Painting solved!', 640, 342, 34, '#7fd1c0');
    labelText(ctx, `Next scene in ${wait}… (Enter for now)`, 640, 384, 20, '#e8dcf5', 'center', 400);
  }

  if (state.finished) {
    ctx.fillStyle = 'rgba(20,12,30,.78)';
    ctx.fillRect(0, 92, VIEW_W, 524);
    roundedPanel(ctx, 340, 196, 600, 330, 24, '#2e2138');
    labelText(ctx, '🏮 Ledger Complete!', 640, 252, 44, '#ffe9b8');
    labelText(ctx, 'All 28 differences found across 4 paintings.', 640, 300, 22, '#e8dcf5', 'center', 400);
    labelText(ctx, `Final score  ${state.score}`, 640, 356, 36, '#ffd166');
    labelText(ctx, `Time ${formatClock(elapsedSeconds(now))} · Mistakes ${state.mistakes}`, 640, 402, 22, '#cbb8dd', 'center', 400);
    roundedPanel(ctx, 520, 440, 240, 56, 14, '#2e7d6b');
    labelText(ctx, '↻ Play again (R)', 640, 469, 22, '#ffffff');
  }
}

// ---- input ---------------------------------------------------------------

function toViewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    viewX: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    viewY: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelCoords(viewX, viewY) {
  if (viewY < PANEL_Y || viewY > PANEL_Y + PANEL_H) return null;
  if (viewX >= LEFT_X && viewX <= LEFT_X + PANEL_W) {
    return { panel: 0, panelX: viewX - LEFT_X, panelY: viewY - PANEL_Y };
  }
  if (viewX >= RIGHT_X && viewX <= RIGHT_X + PANEL_W) {
    return { panel: 1, panelX: viewX - RIGHT_X, panelY: viewY - PANEL_Y };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const { viewX, viewY } = toViewCoords(event);
  const inside = panelCoords(viewX, viewY);
  state.pointer = { viewX, viewY, panel: inside?.panel ?? null, panelX: inside?.panelX ?? null, panelY: inside?.panelY ?? null };
});

canvas.addEventListener('pointerdown', (event) => {
  const { viewX, viewY } = toViewCoords(event);
  if (state.finished) {
    if (viewX >= 520 && viewX <= 760 && viewY >= 440 && viewY <= 496) startScene(0, false);
    return;
  }
  for (const button of BUTTONS) {
    if (viewX >= button.x && viewX <= button.x + button.w && viewY >= button.y && viewY <= button.y + button.h) {
      if (button.id === 'hint') useHint();
      if (button.id === 'loupe') {
        state.loupeOn = !state.loupeOn;
        announce(state.loupeOn ? 'Loupe on: hover a painting to magnify it.' : 'Loupe off.');
      }
      if (button.id === 'pause') togglePause();
      return;
    }
  }
  const inside = panelCoords(viewX, viewY);
  if (inside) {
    state.crosshair = { x: inside.panelX, y: inside.panelY, panel: inside.panel, visible: false };
    guessAt(inside.panelX, inside.panelY);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 8 : 26;
  const move = (dx, dy) => {
    state.crosshair.visible = true;
    state.crosshair.x = Math.min(PANEL_W - 8, Math.max(8, state.crosshair.x + dx));
    state.crosshair.y = Math.min(PANEL_H - 8, Math.max(8, state.crosshair.y + dy));
    event.preventDefault();
  };
  if (key === 'arrowleft' || key === 'a') move(-step, 0);
  else if (key === 'arrowright' || key === 'd') move(step, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -step);
  else if (key === 'arrowdown' || key === 's') move(0, step);
  else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (state.finished) startScene(0, false);
    else if (state.sceneDoneAt) advanceScene();
    else {
      state.crosshair.visible = true;
      guessAt(state.crosshair.x, state.crosshair.y);
    }
  } else if (key === 'h') useHint();
  else if (key === 'l') {
    state.loupeOn = !state.loupeOn;
    announce(state.loupeOn ? 'Loupe on: hover a painting to magnify it.' : 'Loupe off.');
  } else if (key === 'p') togglePause();
  else if (key === 'm') {
    setMuted(!isMuted());
    announce(isMuted() ? 'Sound off.' : 'Sound on.');
  } else if (key === 'r') startScene(0, false);
  else if (key >= '1' && key <= '4') startScene(Number(key) - 1);
});

function advanceScene() {
  if (state.sceneIndex < SCENES.length - 1) startScene(state.sceneIndex + 1);
  else {
    state.finished = true;
    state.sceneDoneAt = 0;
    announce(`Ledger complete! Final score ${state.score}. Press R to play again.`);
  }
}

// ---- screenshot staging + main loop ---------------------------------------
// ?shot=harbour|market|cabin|reef stages a mid-game frame for screenshots:
// some differences already ringed, several still hiding, counter mid-count.

if (shotMode) {
  const staged = {
    harbour: { scene: 0, found: 3, score: 340, seconds: 96, message: 'Found: the sail stripes changed colour. 4 to go. +120' },
    market: { scene: 1, found: 4, score: 980, seconds: 231, message: 'Found: the middle lantern changed colour. 3 to go. +140' },
    cabin: { scene: 2, found: 2, score: 1510, seconds: 389, message: "Found: the snowman's scarf changed colour. 5 to go. +100" },
    reef: { scene: 3, found: 5, score: 2260, seconds: 512, message: "Found: the lead fish's stripe changed colour. 2 to go. +160" },
  }[shotMode];
  if (staged) {
    state.sceneIndex = staged.scene;
    state.found = new Set(currentScene().differences.slice(0, staged.found).map((diff) => diff.id));
    state.score = staged.score;
    state.hintsLeft = 2;
    state.startedAt = performance.now() - staged.seconds * 1000;
    announce(staged.message);
  }
}

function frame(now) {
  if (state.sceneDoneAt && now - state.sceneDoneAt > 3000) advanceScene();
  paintFrame(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
