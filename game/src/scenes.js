// Four original picture-book scenes. Each painter receives the set of
// difference ids that are "changed" in the right-hand panel; the left panel
// is painted with an empty set, so the two pictures differ exactly at the
// declared hotspots and nowhere else.

import {
  verticalGradient, filledCircle, ringCircle, roundedPanel, triangle,
  thickLine, softCloud, fivePointStar, seededScatter, labelText,
} from './paint.js';

function paintHarbourDawn(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, '#f7c873', '#fdeeda', 330);
  ctx.fillRect(0, 0, 596, 330);
  filledCircle(ctx, 492, 82, 42, '#ffdf8e');
  ringCircle(ctx, 492, 82, 54, 'rgba(255,190,90,.55)', 7);
  softCloud(ctx, 52, 66, 0.85, 'rgba(255,250,238,.92)');
  softCloud(ctx, 300, 44, 0.6, 'rgba(255,246,228,.85)');
  softCloud(ctx, 176, 118, 0.5, 'rgba(255,250,238,.75)');

  // Distant headland and harbour houses.
  triangle(ctx, 0, 330, 150, 238, 300, 330, '#7d9b8a');
  triangle(ctx, 380, 330, 520, 252, 596, 330, '#8fae97');
  const houses = [[34, 282, '#c96f4a'], [92, 292, '#e0a458'], [452, 288, '#b85c48'], [512, 296, '#d98e5f']];
  for (const [hx, hy, roof] of houses) {
    roundedPanel(ctx, hx, hy, 46, 42, 3, '#fff3df');
    triangle(ctx, hx - 5, hy + 2, hx + 23, hy - 24, hx + 51, hy + 2, roof);
    roundedPanel(ctx, hx + 17, hy + 18, 13, 24, 2, '#6b4a35');
  }
  // The lit window is one of the differences.
  roundedPanel(ctx, 101, 300, 11, 13, 2, '#5d6d7e');
  roundedPanel(ctx, 43, 290, 11, 13, 2, '#5d6d7e');
  roundedPanel(ctx, 461, 296, 11, 13, 2, changed.has('lit-window') ? '#ffe066' : '#5d6d7e');

  // Lighthouse on its rock.
  triangle(ctx, 238, 352, 292, 300, 346, 352, '#6e6259');
  for (let band = 0; band < 4; band++) {
    ctx.fillStyle = band % 2 ? '#f4ead8' : '#c94f42';
    ctx.fillRect(276 - band * 2, 176 + band * 34, 32 + band * 4, 34);
  }
  roundedPanel(ctx, 268, 158, 48, 20, 4, '#37424e');
  filledCircle(ctx, 292, 168, 9, changed.has('lighthouse-lamp') ? '#8b98a5' : '#ffe98a');
  if (!changed.has('lighthouse-lamp')) ringCircle(ctx, 292, 168, 16, 'rgba(255,220,110,.65)', 5);
  triangle(ctx, 262, 158, 292, 132, 322, 158, '#37424e');
  // Pennant flag: present on the left, swapped colour on the right.
  thickLine(ctx, 292, 132, 292, 104, '#37424e', 4);
  triangle(ctx, 292, 104, 292, 122, 326, 113, changed.has('pennant') ? '#2e86ab' : '#e4572e');

  // Sea with deterministic sparkle.
  ctx.fillStyle = verticalGradient(ctx, '#3d8fa8', '#175d78');
  ctx.fillRect(0, 330, 596, 170);
  for (const [a, b] of seededScatter(41, 46)) {
    thickLine(ctx, a * 580 + 6, 342 + b * 142, a * 580 + 26, 342 + b * 142, 'rgba(220,245,255,.5)', 3);
  }

  // Fishing boat with a striped sail.
  thickLine(ctx, 150, 300, 150, 196, '#5d4030', 6);
  triangle(ctx, 156, 204, 156, 296, 224, 296, '#fff7e8');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(156, 204); ctx.lineTo(156, 296); ctx.lineTo(224, 296); ctx.closePath();
  ctx.clip();
  ctx.fillStyle = changed.has('sail-stripe') ? '#2e86ab' : '#e4572e';
  ctx.fillRect(150, 238, 80, 17);
  ctx.fillRect(150, 272, 80, 13);
  ctx.restore();
  triangle(ctx, 144, 214, 144, 296, 96, 296, '#f2d8a7');
  ctx.beginPath();
  ctx.moveTo(78, 300); ctx.lineTo(238, 300); ctx.lineTo(214, 338); ctx.lineTo(104, 338); ctx.closePath();
  ctx.fillStyle = '#8a4b32'; ctx.fill();
  ctx.fillStyle = '#a85f3d'; ctx.fillRect(78, 300, 160, 9);
  filledCircle(ctx, 128, 320, 8, '#f7e3b0');
  filledCircle(ctx, 164, 320, 8, '#f7e3b0');
  filledCircle(ctx, 200, 320, 8, '#f7e3b0');

  // Buoy, crates on the quay, gulls.
  filledCircle(ctx, 468, 404, 20, changed.has('buoy') ? '#f2b134' : '#d64541');
  ctx.fillStyle = '#fff7e8'; ctx.fillRect(448, 396, 40, 10);
  thickLine(ctx, 468, 384, 468, 366, '#37424e', 4);
  filledCircle(ctx, 468, 362, 6, '#37424e');
  roundedPanel(ctx, 24, 420, 596 - 48, 44, 6, '#9a7b5f');
  for (let plank = 0; plank < 9; plank++) thickLine(ctx, 44 + plank * 62, 424, 44 + plank * 62, 460, 'rgba(90,64,44,.45)', 3);
  roundedPanel(ctx, 66, 382, 52, 42, 4, '#b98a5e');
  thickLine(ctx, 66, 382, 118, 424, '#8a6544', 5);
  thickLine(ctx, 118, 382, 66, 424, '#8a6544', 5);
  if (changed.has('crate-star')) fivePointStar(ctx, 150, 402, 15, '#e4572e');
  else ringCircle(ctx, 150, 402, 13, '#e4572e', 5);
  roundedPanel(ctx, 132, 424, 38, 34, 4, '#a87c52');
  const gull = (gx, gy, s) => {
    ctx.beginPath();
    ctx.arc(gx - 13 * s, gy, 13 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(gx + 13 * s, gy, 13 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = '#37424e'; ctx.lineWidth = 3.4; ctx.stroke();
  };
  gull(96, 120, 1); gull(150, 92, 0.8); gull(410, 130, 0.9);
  if (changed.has('extra-gull')) gull(214, 118, 1);
  labelText(ctx, 'HARBOUR DAWN', 298, 486, 15, 'rgba(255,247,232,.85)');
}

function paintNightMarket(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, '#1d2440', '#3c2a52', 360);
  ctx.fillRect(0, 0, 596, 500);
  for (const [a, b] of seededScatter(97, 70)) {
    filledCircle(ctx, a * 590 + 3, b * 210 + 8, b > 0.85 ? 2.4 : 1.4, 'rgba(255,244,214,.85)');
  }
  // Crescent moon; the changed panel shows it fuller.
  filledCircle(ctx, 512, 70, 34, '#f6e7bd');
  filledCircle(ctx, changed.has('moon') ? 532 : 494, 60, 30, '#232a4a');

  // String lights sagging between poles.
  thickLine(ctx, 30, 120, 30, 430, '#141a30', 8);
  thickLine(ctx, 566, 120, 566, 430, '#141a30', 8);
  for (let bulb = 0; bulb <= 12; bulb++) {
    const t = bulb / 12;
    const bx = 30 + t * 536;
    const by = 122 + Math.sin(t * Math.PI) * 44;
    if (bulb > 0) {
      const pt = (bulb - 1) / 12;
      thickLine(ctx, 30 + pt * 536, 122 + Math.sin(pt * Math.PI) * 44, bx, by, 'rgba(10,12,24,.8)', 2.5);
    }
    filledCircle(ctx, bx, by + 9, 6, ['#ffb454', '#ff7a6b', '#7fd1c0', '#ffd166'][bulb % 4]);
  }

  // Three market stalls.
  const stall = (sx, awningA, awningB, goods) => {
    roundedPanel(ctx, sx, 330, 150, 104, 5, '#5d4037');
    roundedPanel(ctx, sx + 8, 342, 134, 14, 3, '#8a6544');
    for (let stripe = 0; stripe < 6; stripe++) {
      ctx.fillStyle = stripe % 2 ? awningA : awningB;
      ctx.beginPath();
      ctx.moveTo(sx - 8 + stripe * 28, 268);
      ctx.lineTo(sx + 20 + stripe * 28, 268);
      ctx.lineTo(sx + 14 + stripe * 28, 306);
      ctx.lineTo(sx - 14 + stripe * 28, 306);
      ctx.closePath(); ctx.fill();
    }
    thickLine(ctx, sx + 6, 306, sx + 6, 434, '#3e2a22', 7);
    thickLine(ctx, sx + 144, 306, sx + 144, 434, '#3e2a22', 7);
    goods(sx);
  };
  stall(48, '#c94f42', '#f4ead8', (sx) => {
    for (let jar = 0; jar < 5; jar++) {
      roundedPanel(ctx, sx + 16 + jar * 27, 306, 19, 30, 6, ['#e8a13a', '#b84a6e', '#5f9e6e', '#d64541', '#e8a13a'][jar]);
      roundedPanel(ctx, sx + 19 + jar * 27, 300, 13, 8, 2, '#37424e');
    }
    for (let jar = 0; jar < 4; jar++) filledCircle(ctx, sx + 28 + jar * 32, 386, 13, ['#f2b134', '#ff7a6b', '#7fd1c0', '#ffd166'][jar]);
  });
  stall(224, changed.has('awning') ? '#2e86ab' : '#7a4a8c', '#f4ead8', (sx) => {
    for (let loaf = 0; loaf < 4; loaf++) {
      ctx.beginPath();
      ctx.ellipse(sx + 30 + loaf * 32, 322, 15, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e0a458'; ctx.fill();
    }
    labelText(ctx, changed.has('sign-symbol') ? '★ BUNS' : '☾ BUNS', sx + 75, 392, 24, '#ffe9b8');
  });
  stall(400, '#2e7d6b', '#f4ead8', (sx) => {
    const jarCount = changed.has('jar-count') ? 3 : 4;
    for (let jar = 0; jar < jarCount; jar++) {
      roundedPanel(ctx, sx + 18 + jar * 34, 302, 24, 36, 7, ['#7fd1c0', '#ffb454', '#ff7a6b', '#a8c686'][jar]);
    }
    for (let roll = 0; roll < 3; roll++) ringCircle(ctx, sx + 34 + roll * 42, 392, 15, ['#e4572e', '#2e86ab', '#f2b134'][roll], 8);
  });

  // Paper lanterns hanging over the lane.
  const lantern = (lx, ly, colour) => {
    thickLine(ctx, lx, ly - 34, lx, ly - 14, '#141a30', 3);
    ctx.beginPath();
    ctx.ellipse(lx, ly, 20, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = colour; ctx.fill();
    thickLine(ctx, lx - 12, ly - 12, lx - 12, ly + 12, 'rgba(0,0,0,.18)', 2.5);
    thickLine(ctx, lx + 12, ly - 12, lx + 12, ly + 12, 'rgba(0,0,0,.18)', 2.5);
    thickLine(ctx, lx, ly + 16, lx, ly + 28, '#e8c766', 3);
  };
  lantern(128, 214, '#e4572e');
  lantern(298, 196, changed.has('lantern') ? '#7fd1c0' : '#f2b134');
  lantern(468, 214, '#b84a6e');

  // Cobbles, a cat on a crate, and a balloon seller's balloon.
  ctx.fillStyle = '#2a2340'; ctx.fillRect(0, 434, 596, 66);
  for (const [a, b] of seededScatter(13, 36)) {
    ctx.beginPath();
    ctx.ellipse(a * 580 + 8, 442 + b * 48, 17, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(140,130,180,.28)'; ctx.fill();
  }
  roundedPanel(ctx, 194, 428, 54, 40, 4, '#8a6544');
  const catColour = '#141a30';
  ctx.beginPath(); ctx.ellipse(221, 420, 21, 13, 0, 0, Math.PI * 2); ctx.fillStyle = catColour; ctx.fill();
  filledCircle(ctx, 203, 408, 11, catColour);
  triangle(ctx, 195, 402, 198, 390, 204, 400, catColour);
  triangle(ctx, 206, 400, 212, 390, 214, 402, catColour);
  filledCircle(ctx, 200, 408, 2.2, '#ffd166');
  filledCircle(ctx, 207, 408, 2.2, '#ffd166');
  if (!changed.has('cat-tail')) {
    ctx.beginPath();
    ctx.arc(248, 414, 15, Math.PI * 0.9, Math.PI * 1.9);
    ctx.strokeStyle = catColour; ctx.lineWidth = 6; ctx.stroke();
  }
  thickLine(ctx, 540, 352, 522, 286, 'rgba(255,240,210,.7)', 2);
  ctx.beginPath(); ctx.ellipse(518, 258, 24, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = changed.has('balloon') ? '#2e86ab' : '#e4572e'; ctx.fill();
  fivePointStar(ctx, 518, 256, 11, 'rgba(255,247,232,.9)');
  labelText(ctx, 'NIGHT MARKET', 298, 486, 15, 'rgba(255,233,184,.8)');
}

function pineTree(ctx, x, baseY, height, ornamentColour) {
  thickLine(ctx, x, baseY, x, baseY - height * 0.18, '#5d4030', 8);
  for (let tier = 0; tier < 3; tier++) {
    const tierY = baseY - height * (0.16 + tier * 0.27);
    const half = height * (0.34 - tier * 0.08);
    triangle(ctx, x - half, tierY, x, tierY - height * 0.42, x + half, tierY, tier % 2 ? '#2e6b4f' : '#35785a');
    triangle(ctx, x - half * 0.55, tierY - height * 0.2, x, tierY - height * 0.42, x + half * 0.55, tierY - height * 0.2, 'rgba(240,248,255,.75)');
  }
  if (ornamentColour) {
    for (const [dx, dy] of [[-14, -46], [12, -72], [-6, -104], [16, -34]]) {
      filledCircle(ctx, x + dx, baseY + dy, 5.5, ornamentColour);
    }
  }
}

function paintAlpineCabin(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, '#27436b', '#7fa6c9', 330);
  ctx.fillRect(0, 0, 596, 500);
  for (const [a, b] of seededScatter(7, 60)) {
    if (changed.has('missing-star') && a > 0.42 && a < 0.5 && b < 0.2) continue;
    filledCircle(ctx, a * 590 + 3, b * 190 + 6, 1.6, 'rgba(255,255,255,.9)');
  }
  fivePointStar(ctx, 278, 52, 9, '#fff3c4');
  if (!changed.has('missing-star')) fivePointStar(ctx, 332, 88, 7, '#fff3c4');
  filledCircle(ctx, 74, 66, 27, '#f2f6fb');
  filledCircle(ctx, 86, 58, 23, '#2c4a72');
  triangle(ctx, -30, 340, 170, 150, 360, 340, '#5d7d9c');
  triangle(ctx, 120, 340, 330, 130, 540, 340, '#6d8cab');
  triangle(ctx, 300, 172, 330, 130, 362, 172, '#eef6fd');
  triangle(ctx, 144, 184, 170, 150, 198, 184, '#eef6fd');
  ctx.fillStyle = '#e8f1f9'; ctx.fillRect(0, 330, 596, 170);
  for (const [a, b] of seededScatter(23, 30)) {
    ctx.beginPath();
    ctx.ellipse(a * 580 + 8, 344 + b * 140, 26, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(180,205,230,.45)'; ctx.fill();
  }

  pineTree(ctx, 56, 392, 190, null);
  pineTree(ctx, 540, 398, 205, changed.has('tree-baubles') ? '#e4572e' : null);
  pineTree(ctx, 486, 372, 130, null);
  pineTree(ctx, 116, 366, 120, null);

  // Owl watching from the small pine.
  filledCircle(ctx, 116, 292, 15, '#8a6544');
  filledCircle(ctx, 116, 306, 12, '#a87c52');
  if (changed.has('owl-eyes')) {
    thickLine(ctx, 106, 292, 113, 292, '#2b2118', 3);
    thickLine(ctx, 120, 292, 127, 292, '#2b2118', 3);
  } else {
    filledCircle(ctx, 110, 292, 4.6, '#fff7e8');
    filledCircle(ctx, 123, 292, 4.6, '#fff7e8');
    filledCircle(ctx, 110, 292, 2.2, '#2b2118');
    filledCircle(ctx, 123, 292, 2.2, '#2b2118');
  }
  triangle(ctx, 113, 298, 120, 298, 116, 304, '#e8a13a');

  // Cabin with chimney smoke.
  roundedPanel(ctx, 196, 308, 204, 118, 6, '#7a4b32');
  for (let log = 0; log < 5; log++) thickLine(ctx, 200, 330 + log * 22, 396, 330 + log * 22, 'rgba(60,36,22,.5)', 4);
  triangle(ctx, 178, 314, 298, 226, 418, 314, '#4a3226');
  triangle(ctx, 206, 288, 298, 226, 392, 288, '#eef6fd');
  roundedPanel(ctx, 352, 238, 30, 52, 3, '#6e6259');
  const puffs = changed.has('smoke') ? 2 : 4;
  for (let puff = 0; puff < puffs; puff++) {
    softCloud(ctx, 352 + puff * 17, 222 - puff * 26, 0.42 + puff * 0.1, 'rgba(240,246,252,.88)');
  }
  roundedPanel(ctx, 278, 352, 42, 74, 5, '#4a3226');
  filledCircle(ctx, 310, 390, 4, '#e8c766');
  ringCircle(ctx, 299, 330, 17, '#2e6b4f', 7);
  filledCircle(ctx, 299, 314, 5, '#d64541');
  // Curtained window: curtain colour is a difference.
  roundedPanel(ctx, 218, 340, 44, 44, 4, '#ffe9a8');
  ctx.fillStyle = changed.has('curtain') ? '#2e86ab' : '#c94f42';
  ctx.fillRect(218, 340, 13, 44);
  ctx.fillRect(249, 340, 13, 44);
  thickLine(ctx, 240, 340, 240, 384, '#7a4b32', 4);
  roundedPanel(ctx, 334, 340, 44, 44, 4, '#ffe9a8');
  thickLine(ctx, 356, 340, 356, 384, '#7a4b32', 4);
  thickLine(ctx, 334, 362, 378, 362, '#7a4b32', 4);

  // Snowman with a scarf, and a sled.
  filledCircle(ctx, 452, 424, 30, '#ffffff');
  ringCircle(ctx, 452, 424, 30, 'rgba(140,175,210,.8)', 3);
  filledCircle(ctx, 452, 376, 21, '#ffffff');
  ringCircle(ctx, 452, 376, 21, 'rgba(140,175,210,.8)', 3);
  filledCircle(ctx, 445, 372, 3, '#2b2118');
  filledCircle(ctx, 459, 372, 3, '#2b2118');
  triangle(ctx, 452, 378, 452, 384, 474, 381, '#e8842c');
  ctx.fillStyle = changed.has('scarf') ? '#2e86ab' : '#c94f42';
  ctx.fillRect(432, 392, 40, 11);
  ctx.fillRect(462, 392, 12, 34);
  thickLine(ctx, 428, 410, 398, 388, '#7a4b32', 5);
  thickLine(ctx, 476, 410, 504, 392, '#7a4b32', 5);
  filledCircle(ctx, 452, 418, 3.6, '#2b2118');
  filledCircle(ctx, 452, 434, 3.6, '#2b2118');

  const sledColour = changed.has('sled') ? '#2e7d6b' : '#c94f42';
  roundedPanel(ctx, 96, 446, 104, 12, 5, sledColour);
  thickLine(ctx, 104, 458, 104, 472, '#7a4b32', 5);
  thickLine(ctx, 186, 458, 186, 472, '#7a4b32', 5);
  thickLine(ctx, 92, 474, 212, 474, '#8a6544', 6);
  ctx.beginPath(); ctx.arc(214, 466, 9, Math.PI * 1.4, Math.PI * 2.1);
  ctx.strokeStyle = '#8a6544'; ctx.lineWidth = 6; ctx.stroke();
  labelText(ctx, 'ALPINE CABIN', 298, 486, 15, 'rgba(70,100,140,.85)');
}

function paintCoralReef(ctx, changed) {
  ctx.fillStyle = verticalGradient(ctx, '#7fd1c0', '#14607a');
  ctx.fillRect(0, 0, 596, 500);
  for (let ray = 0; ray < 5; ray++) {
    ctx.beginPath();
    ctx.moveTo(60 + ray * 120, 0);
    ctx.lineTo(120 + ray * 120, 0);
    ctx.lineTo(70 + ray * 120, 380);
    ctx.lineTo(10 + ray * 120, 380);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,220,.10)';
    ctx.fill();
  }
  for (const [a, b] of seededScatter(59, 40)) {
    ringCircle(ctx, a * 580 + 8, b * 400 + 20, 2.5 + b * 3, 'rgba(230,255,255,.55)', 1.6);
  }
  ctx.fillStyle = '#e8d8a8'; ctx.fillRect(0, 428, 596, 72);
  for (const [a, b] of seededScatter(31, 26)) {
    ctx.beginPath();
    ctx.ellipse(a * 580 + 8, 438 + b * 52, 22, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(190,165,105,.5)'; ctx.fill();
  }

  // Coral garden along the sand.
  const coralBranch = (x, colour, tall) => {
    thickLine(ctx, x, 440, x, 440 - tall, colour, 11);
    thickLine(ctx, x, 440 - tall * 0.55, x - 26, 440 - tall * 0.95, colour, 8);
    thickLine(ctx, x, 440 - tall * 0.7, x + 24, 440 - tall * 1.08, colour, 8);
    filledCircle(ctx, x, 440 - tall, 8, colour);
    filledCircle(ctx, x - 26, 440 - tall * 0.95, 6, colour);
    filledCircle(ctx, x + 24, 440 - tall * 1.08, 6, colour);
  };
  coralBranch(64, '#ff7a6b', 92);
  coralBranch(150, '#e88bb0', 64);
  coralBranch(512, '#ff9e64', 104);
  if (!changed.has('coral-branch')) coralBranch(438, '#c77dbb', 72);
  else coralBranch(438, '#c77dbb', 40);
  for (let weed = 0; weed < 7; weed++) {
    const wx = 210 + weed * 30;
    ctx.beginPath();
    ctx.moveTo(wx, 452);
    ctx.quadraticCurveTo(wx - 12, 402, wx + 4, 362 - (weed % 3) * 16);
    ctx.strokeStyle = '#2e8b6e'; ctx.lineWidth = 7; ctx.stroke();
  }

  // Treasure chest with a gem in the lid.
  roundedPanel(ctx, 252, 392, 104, 58, 7, '#7a4b32');
  ctx.beginPath(); ctx.arc(304, 394, 52, Math.PI, 0); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  ctx.fillStyle = '#e8c766';
  ctx.fillRect(252, 418, 104, 9);
  ctx.fillRect(296, 352, 16, 98);
  filledCircle(ctx, 304, 428, 10, '#e8c766');
  fivePointStar(ctx, 304, 380, 13, changed.has('chest-gem') ? '#7fd1c0' : '#e4572e');
  for (let coin = 0; coin < 6; coin++) filledCircle(ctx, 238 + coin * 24, 458 + (coin % 2) * 9, 8, '#f2c94c');

  // Turtle cruising over the chest; one shell spot comes and goes.
  ctx.beginPath(); ctx.ellipse(180, 196, 62, 40, -0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#3f7d5a'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(180, 196, 48, 30, -0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#5da374'; ctx.fill();
  for (const [dx, dy] of [[-26, -10], [0, -18], [26, -8], [-14, 12], [16, 12]]) {
    filledCircle(ctx, 180 + dx, 196 + dy, 9, 'rgba(38,84,58,.65)');
  }
  if (!changed.has('turtle-spot')) filledCircle(ctx, 180, 196, 10, 'rgba(38,84,58,.8)');
  filledCircle(ctx, 248, 184, 17, '#7fb98e');
  filledCircle(ctx, 254, 180, 3.4, '#17352a');
  ctx.beginPath(); ctx.ellipse(140, 240, 24, 11, 0.7, 0, Math.PI * 2); ctx.fillStyle = '#7fb98e'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(226, 238, 24, 11, -0.7, 0, Math.PI * 2); ctx.fillStyle = '#7fb98e'; ctx.fill();

  // Fish school; the lead fish wears a stripe that changes colour.
  const fish = (fx, fy, scale, body, stripe) => {
    ctx.beginPath(); ctx.ellipse(fx, fy, 30 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = body; ctx.fill();
    triangle(ctx, fx - 28 * scale, fy, fx - 48 * scale, fy - 15 * scale, fx - 48 * scale, fy + 15 * scale, body);
    ctx.fillStyle = stripe;
    ctx.fillRect(fx - 4 * scale, fy - 15 * scale, 9 * scale, 30 * scale);
    filledCircle(ctx, fx + 17 * scale, fy - 4 * scale, 3.4 * scale, '#17352a');
  };
  fish(404, 128, 1.15, '#f2a541', changed.has('fish-stripe') ? '#2e86ab' : '#c94f42');
  fish(486, 176, 0.85, '#e88bb0', '#fff1f6');
  fish(96, 104, 0.8, '#5db9d6', '#eaf7ff');
  fish(150, 66, 0.62, '#ffd166', '#e8842c');
  fish(520, 84, 0.66, '#a8c686', '#f4f9e8');

  // Seahorse, starfish, and a bubble trail.
  ctx.beginPath();
  ctx.arc(70, 300, 26, Math.PI * 0.4, Math.PI * 1.75);
  ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 15; ctx.stroke();
  filledCircle(ctx, 92, 272, 13, '#e8a13a');
  triangle(ctx, 92, 262, 92, 282, 116, 274, '#e8a13a');
  filledCircle(ctx, 96, 268, 3, '#5d3a12');
  triangle(ctx, 52, 282, 30, 268, 44, 300, '#c77d2a');
  thickLine(ctx, 58, 292, 76, 300, 'rgba(93,58,18,.45)', 3);
  thickLine(ctx, 54, 308, 72, 314, 'rgba(93,58,18,.45)', 3);
  if (!changed.has('seahorse-curl')) ringCircle(ctx, 52, 330, 11, '#e8a13a', 7);
  fivePointStar(ctx, 560, 452, 24, changed.has('starfish') ? '#c77dbb' : '#ff8c42', 0.4);
  filledCircle(ctx, 560, 452, 5, 'rgba(255,255,255,.75)');
  const bubbles = changed.has('bubble-trail') ? 3 : 6;
  for (let bubble = 0; bubble < bubbles; bubble++) {
    ringCircle(ctx, 452 + (bubble % 2) * 16, 320 - bubble * 30, 7 + bubble * 1.6, 'rgba(235,255,255,.85)', 2.4);
  }
  labelText(ctx, 'CORAL REEF', 298, 486, 15, 'rgba(20,70,90,.8)');
}

export const SCENES = [
  {
    id: 'harbour', name: 'Harbour Dawn', paint: paintHarbourDawn,
    differences: [
      { id: 'sail-stripe', x: 184, y: 256, r: 40, label: 'the sail stripes changed colour' },
      { id: 'pennant', x: 306, y: 113, r: 30, label: 'the lighthouse pennant changed colour' },
      { id: 'lighthouse-lamp', x: 292, y: 168, r: 30, label: 'the lighthouse lamp went dark' },
      { id: 'extra-gull', x: 214, y: 118, r: 38, label: 'an extra gull appeared' },
      { id: 'buoy', x: 468, y: 398, r: 36, label: 'the buoy changed colour' },
      { id: 'lit-window', x: 466, y: 302, r: 30, label: 'a harbour window lit up' },
      { id: 'crate-star', x: 150, y: 402, r: 34, label: 'the crate mark became a star' },
    ],
  },
  {
    id: 'market', name: 'Night Market', paint: paintNightMarket,
    differences: [
      { id: 'lantern', x: 298, y: 196, r: 38, label: 'the middle lantern changed colour' },
      { id: 'awning', x: 299, y: 287, r: 52, label: 'the bun stall awning changed colour' },
      { id: 'sign-symbol', x: 299, y: 392, r: 44, label: 'the bun sign swapped its symbol' },
      { id: 'jar-count', x: 520, y: 320, r: 40, label: 'a jar vanished from the right stall' },
      { id: 'moon', x: 512, y: 66, r: 42, label: 'the moon grew fuller' },
      { id: 'cat-tail', x: 242, y: 414, r: 36, label: 'the cat lost its tail curl' },
      { id: 'balloon', x: 518, y: 258, r: 40, label: 'the balloon changed colour' },
    ],
  },
  {
    id: 'cabin', name: 'Alpine Cabin', paint: paintAlpineCabin,
    differences: [
      { id: 'scarf', x: 452, y: 402, r: 40, label: "the snowman's scarf changed colour" },
      { id: 'smoke', x: 392, y: 182, r: 46, label: 'two smoke puffs drifted away' },
      { id: 'owl-eyes', x: 116, y: 294, r: 32, label: 'the owl closed its eyes' },
      { id: 'sled', x: 148, y: 452, r: 44, label: 'the sled changed colour' },
      { id: 'missing-star', x: 332, y: 88, r: 34, label: 'a bright star vanished' },
      { id: 'curtain', x: 240, y: 362, r: 38, label: 'the cabin curtains changed colour' },
      { id: 'tree-baubles', x: 540, y: 330, r: 48, label: 'baubles appeared on the tall pine' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', paint: paintCoralReef,
    differences: [
      { id: 'fish-stripe', x: 404, y: 128, r: 42, label: "the lead fish's stripe changed colour" },
      { id: 'chest-gem', x: 304, y: 380, r: 38, label: 'the chest gem changed colour' },
      { id: 'bubble-trail', x: 458, y: 238, r: 46, label: 'three bubbles popped' },
      { id: 'starfish', x: 560, y: 452, r: 38, label: 'the starfish changed colour' },
      { id: 'turtle-spot', x: 180, y: 196, r: 42, label: 'a spot left the turtle shell' },
      { id: 'coral-branch', x: 438, y: 386, r: 44, label: 'the purple coral shrank' },
      { id: 'seahorse-curl', x: 58, y: 318, r: 40, label: "the seahorse's tail uncurled" },
    ],
  },
];
