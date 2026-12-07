// Painterly Canvas 2D backdrop generator and live atmosphere renderer for all 4 scenes:
// Harbor Pier, Watchmaker's Loft, Belltower Mechanism, and Lighthouse Lantern Room.

import { drawMaris, drawOrin, drawWren } from './character.js';
import { areDialsAligned } from './puzzles.js';
import { GLYPHS } from './hotspots.js';
import { ROOMS, SCENE_HEIGHT, STAGE_WIDTH } from './rooms.js';

const backdropCache = new Map();

function makeRng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintBrushDabs(ctx, rng, count, x0, y0, x1, y1, rxMin, rxMax, ryMin, ryMax, palette, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i += 1) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    const rx = rxMin + rng() * (rxMax - rxMin);
    const ry = ryMin + rng() * (ryMax - ryMin);
    const rot = (rng() - 0.5) * 0.45;
    ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintCloudBands(ctx, rng, yMin, yMax, palettes, count = 18) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const cx = rng() * STAGE_WIDTH;
    const cy = yMin + rng() * (yMax - yMin);
    const w = 130 + rng() * 210;
    const h = 14 + rng() * 24;
    const col = palettes[i % palettes.length];
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, w);
    grad.addColorStop(0, col);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, h, (rng() - 0.5) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintWoodPlanks(ctx, rng, x, y, w, h, baseColors, plankCount) {
  const plankH = h / plankCount;
  for (let i = 0; i < plankCount; i += 1) {
    const py = y + i * plankH;
    ctx.fillStyle = baseColors[i % baseColors.length];
    ctx.fillRect(x, py, w, plankH - 1.5);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.35)';
    ctx.fillRect(x, py + plankH - 2, w, 2);

    // Painterly wood grain streaks
    paintBrushDabs(
      ctx,
      rng,
      14,
      x + 20,
      py + 4,
      x + w - 20,
      py + plankH - 5,
      18,
      62,
      1.2,
      2.6,
      ['rgba(255, 214, 162, 0.14)', 'rgba(18, 12, 8, 0.22)'],
      0.7,
    );
  }
}

function paintStoneMasonry(ctx, rng, x, y, w, h, rows, cols, palette) {
  const rowH = h / rows;
  const colW = w / cols;
  for (let r = 0; r < rows; r += 1) {
    const offset = (r % 2) * (colW * 0.45);
    for (let c = -1; c <= cols; c += 1) {
      const sx = x + c * colW + offset;
      const sy = y + r * rowH;
      ctx.fillStyle = palette[(r * 7 + c * 3 + 12) % palette.length];
      ctx.strokeStyle = 'rgba(8, 12, 20, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx + 1.5, sy + 1.5, colW - 3, rowH - 3, 4);
      ctx.fill();
      ctx.stroke();
    }
  }
  paintBrushDabs(ctx, rng, 90, x, y, x + w, y + h, 14, 38, 6, 16, palette, 0.22);
}

function drawGearShape(ctx, cx, cy, outerR, innerR, teeth, holeR, fill, stroke, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spokes
  ctx.fillStyle = 'rgba(13, 19, 30, 0.72)';
  for (let s = 0; s < 5; s += 1) {
    const a = (s / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (innerR * 0.55), Math.sin(a) * (innerR * 0.55), innerR * 0.19, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, holeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function buildPierBackdrop() {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  const ctx = canvas.getContext('2d');
  const rng = makeRng(101);

  // Twilight coastal sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(0, '#0c182c');
  sky.addColorStop(0.45, '#1d3557');
  sky.addColorStop(0.8, '#6a4d62');
  sky.addColorStop(1, '#d98452');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 290);

  // Soft layered coastal twilight clouds
  paintCloudBands(
    ctx,
    rng,
    60,
    248,
    [
      'rgba(104, 78, 108, 0.34)',
      'rgba(218, 132, 86, 0.28)',
      'rgba(244, 186, 120, 0.24)',
      'rgba(48, 72, 110, 0.36)',
    ],
    26,
  );

  // Stars & crescent moon
  ctx.fillStyle = '#f8f2dc';
  for (let i = 0; i < 36; i += 1) {
    const sx = rng() * STAGE_WIDTH;
    const sy = 18 + rng() * 140;
    ctx.globalAlpha = 0.35 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.8 + rng() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#ffe9b8';
  ctx.beginPath();
  ctx.arc(885, 92, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#192d4b';
  ctx.beginPath();
  ctx.arc(894, 86, 20, 0, Math.PI * 2);
  ctx.fill();

  // Distant sea bay
  const sea = ctx.createLinearGradient(0, 255, 0, 440);
  sea.addColorStop(0, '#223e5d');
  sea.addColorStop(0.5, '#152942');
  sea.addColorStop(1, '#0c192b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 255, STAGE_WIDTH, 185);

  // Distant headland & Brinehollow Lighthouse silhouette on upper right
  ctx.fillStyle = '#182438';
  ctx.beginPath();
  ctx.moveTo(860, 265);
  ctx.quadraticCurveTo(960, 225, 1085, 220);
  ctx.lineTo(1280, 212);
  ctx.lineTo(1280, 268);
  ctx.closePath();
  ctx.fill();

  // Lighthouse tower silhouette
  ctx.fillStyle = '#253349';
  ctx.strokeStyle = '#0e1523';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1118, 224);
  ctx.lineTo(1130, 96);
  ctx.lineTo(1158, 96);
  ctx.lineTo(1170, 224);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lighthouse cupola & roof
  ctx.fillStyle = '#1b2638';
  ctx.fillRect(1124, 88, 40, 8);
  ctx.fillStyle = '#3c4e69';
  ctx.fillRect(1131, 68, 26, 20);
  ctx.fillStyle = '#1a2333';
  ctx.beginPath();
  ctx.moveTo(1126, 68);
  ctx.lineTo(1144, 52);
  ctx.lineTo(1162, 68);
  ctx.closePath();
  ctx.fill();

  // Left cliffside & Watchmaker's Loft stone facade
  paintStoneMasonry(ctx, rng, 0, 72, 232, 345, 7, 3, ['#38455c', '#2d394e', '#46546e', '#263042']);
  ctx.fillStyle = '#1c2433';
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(246, 102);
  ctx.lineTo(246, 126);
  ctx.lineTo(0, 96);
  ctx.closePath();
  ctx.fill();

  // Loft warm wooden door frame & arched lintel
  ctx.fillStyle = '#231610';
  ctx.beginPath();
  ctx.roundRect(62, 154, 142, 262, [44, 44, 2, 2]);
  ctx.fill();

  ctx.fillStyle = '#5a3621';
  ctx.strokeStyle = '#1a0f09';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(74, 166, 118, 248, [36, 36, 2, 2]);
  ctx.fill();
  ctx.stroke();

  // Glowing mullioned window inside door
  const winGlow = ctx.createRadialGradient(133, 232, 4, 133, 232, 44);
  winGlow.addColorStop(0, '#ffe49e');
  winGlow.addColorStop(0.6, '#e59d43');
  winGlow.addColorStop(1, '#854b19');
  ctx.fillStyle = winGlow;
  ctx.fillRect(102, 202, 62, 58);
  ctx.strokeStyle = '#2d1a0d';
  ctx.lineWidth = 3;
  ctx.strokeRect(102, 202, 62, 58);
  ctx.beginPath();
  ctx.moveTo(133, 202);
  ctx.lineTo(133, 260);
  ctx.moveTo(102, 231);
  ctx.lineTo(164, 231);
  ctx.stroke();

  // Brass doorknob
  ctx.fillStyle = '#f2c464';
  ctx.beginPath();
  ctx.arc(172, 304, 5, 0, Math.PI * 2);
  ctx.fill();

  // Timber Harbor Pier deck & pilings
  // Pilings below pier edge
  for (let px = 110; px < 1180; px += 195) {
    ctx.fillStyle = '#2d2018';
    ctx.fillRect(px, 475, 28, 140);
    ctx.fillStyle = '#402e23';
    ctx.fillRect(px + 4, 475, 9, 140);
  }

  // Main walkable pier planks
  paintWoodPlanks(ctx, rng, 0, 398, 1135, 115, ['#5c4333', '#523b2c', '#664a38', '#4a3426'], 6);
  // Pier rim beam & foreground apron
  ctx.fillStyle = '#38271c';
  ctx.fillRect(0, 502, 1140, 112);
  paintBrushDabs(ctx, rng, 60, 0, 504, 1140, 610, 26, 80, 4, 10, ['#291c14', '#463124'], 0.4);

  // Back pier railing posts & sag ropes
  ctx.strokeStyle = '#241811';
  ctx.lineWidth = 3;
  for (let rx = 250; rx <= 1040; rx += 160) {
    ctx.fillStyle = '#4f3829';
    ctx.fillRect(rx - 7, 344, 14, 62);
    ctx.strokeRect(rx - 7, 344, 14, 62);
  }
  ctx.strokeStyle = '#8b7352';
  ctx.lineWidth = 3;
  for (let rx = 250; rx < 1040; rx += 160) {
    ctx.beginPath();
    ctx.moveTo(rx, 356);
    ctx.quadraticCurveTo(rx + 80, 378, rx + 160, 356);
    ctx.stroke();
  }

  // Mooring post on left-center pier
  ctx.fillStyle = '#4d3627';
  ctx.strokeStyle = '#1b110b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(238, 318, 36, 108, 6);
  ctx.fill();
  ctx.stroke();
  // Coiled rope around mooring post
  ctx.strokeStyle = '#a38963';
  ctx.lineWidth = 5;
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    ctx.ellipse(256, 386 + r * 8, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Stone bollard behind Brass Tide-Gate Box
  paintStoneMasonry(ctx, rng, 514, 294, 108, 128, 3, 2, ['#48556a', '#3b475a', '#55647c']);

  // Iron davits crane for Barnacle Tide-Bell at pier edge
  ctx.strokeStyle = '#222b38';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1058, 434);
  ctx.lineTo(1058, 268);
  ctx.quadraticCurveTo(1058, 242, 1012, 250);
  ctx.lineTo(996, 268);
  ctx.stroke();

  return canvas;
}

function buildLoftBackdrop() {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  const ctx = canvas.getContext('2d');
  const rng = makeRng(202);

  // Warm burnt-umber timber interior walls
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 415);
  wallGrad.addColorStop(0, '#2a1a13');
  wallGrad.addColorStop(0.55, '#42281c');
  wallGrad.addColorStop(1, '#261710');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, STAGE_WIDTH, 415);

  // Vertical timber wainscoting & warm plastered wall shading
  for (let px = 0; px < STAGE_WIDTH; px += 46) {
    ctx.fillStyle = px % 92 === 0 ? 'rgba(84, 52, 36, 0.25)' : 'rgba(28, 16, 10, 0.22)';
    ctx.fillRect(px, 0, 44, 415);
  }
  // Subtle warm shelf & horologist jars behind workbench
  ctx.fillStyle = '#331d12';
  ctx.fillRect(344, 152, 118, 12);
  ctx.fillStyle = '#d4a34c';
  ctx.fillRect(362, 128, 16, 24);
  ctx.fillStyle = '#5bb8ad';
  ctx.fillRect(392, 124, 14, 28);
  ctx.fillStyle = '#b95c3c';
  ctx.fillRect(422, 132, 18, 20);

  // Exposed wooden ceiling beams
  ctx.fillStyle = '#24140d';
  for (let bx = 90; bx < STAGE_WIDTH; bx += 220) {
    ctx.fillRect(bx, 0, 26, 415);
  }
  ctx.fillRect(0, 0, STAGE_WIDTH, 28);

  // Arched twilight sea-window in back wall
  const winX = 485;
  const winY = 66;
  const winW = 240;
  const winH = 210;
  const nightSky = ctx.createLinearGradient(0, winY, 0, winY + winH);
  nightSky.addColorStop(0, '#10213c');
  nightSky.addColorStop(0.7, '#2c4c70');
  nightSky.addColorStop(1, '#c27950');
  ctx.fillStyle = nightSky;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, [120, 120, 4, 4]);
  ctx.fill();

  // Lighthouse visible outside window
  ctx.fillStyle = '#182538';
  ctx.fillRect(winX + 162, winY + 95, 22, 92);
  ctx.fillStyle = '#24364e';
  ctx.fillRect(winX + 158, winY + 88, 30, 8);
  ctx.fillStyle = '#1c293d';
  ctx.fillRect(winX, winY + 178, winW, 32);

  ctx.strokeStyle = '#1e120b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, [120, 120, 4, 4]);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + 115);
  ctx.lineTo(winX + winW, winY + 115);
  ctx.stroke();

  // Left Pier Door
  ctx.fillStyle = '#3e2518';
  ctx.strokeStyle = '#190e08';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(70, 170, 120, 250, [34, 34, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#233b5b';
  ctx.fillRect(96, 204, 68, 74);
  ctx.strokeRect(96, 204, 68, 74);

  // Tall Grandfather Clock cabinet left-center
  ctx.fillStyle = '#4e2b19';
  ctx.strokeStyle = '#1a0e08';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(236, 134, 82, 282, [28, 28, 4, 4]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f2e0ba';
  ctx.beginPath();
  ctx.arc(277, 182, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1a140d';
  ctx.fillRect(256, 224, 42, 136);

  // Hanging brass astrolabes & gear shelves
  drawGearShape(ctx, 412, 122, 34, 26, 10, 6, '#b7883a', '#2b1b08', 0.2);
  drawGearShape(ctx, 765, 108, 28, 21, 8, 5, '#c79642', '#2b1b08', 0.5);

  // Mahogany Horologist's Workbench
  ctx.fillStyle = '#5e351f';
  ctx.strokeStyle = '#1f1109';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(338, 328, 422, 92, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#754429';
  ctx.fillRect(332, 322, 434, 16);
  ctx.strokeRect(332, 322, 434, 16);

  // Green Banker's Lamp on bench center
  ctx.fillStyle = '#d5a349';
  ctx.fillRect(512, 284, 10, 38);
  ctx.fillStyle = '#2d8a68';
  ctx.strokeStyle = '#14382b';
  ctx.beginPath();
  ctx.ellipse(517, 278, 24, 11, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right corkboard for Chime Blueprint
  ctx.fillStyle = '#4f331e';
  ctx.strokeStyle = '#1d1108';
  ctx.lineWidth = 3;
  ctx.fillRect(796, 156, 148, 144);
  ctx.strokeRect(796, 156, 148, 144);

  // Right stone Belltower spiral stairwell
  paintStoneMasonry(ctx, rng, 1020, 124, 194, 304, 6, 3, ['#38475e', '#2d3a4e', '#445570']);
  ctx.fillStyle = '#141e2e';
  ctx.beginPath();
  ctx.roundRect(1042, 146, 148, 276, [74, 74, 0, 0]);
  ctx.fill();

  // Spiral stone stairs steps inside arch
  for (let s = 0; s < 6; s += 1) {
    ctx.fillStyle = s % 2 === 0 ? '#50607a' : '#404e66';
    ctx.fillRect(1046 + s * 10, 388 - s * 38, 140 - s * 12, 16);
  }

  // Polished workshop floorboards
  paintWoodPlanks(ctx, rng, 0, 412, STAGE_WIDTH, 202, ['#643d27', '#583420', '#6d432b', '#4d2d1b'], 8);

  return canvas;
}

function buildBelltowerBackdrop() {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  const ctx = canvas.getContext('2d');
  const rng = makeRng(303);

  // Stone tower masonry wall
  paintStoneMasonry(ctx, rng, 0, 0, STAGE_WIDTH, 424, 8, 12, ['#26354a', '#2e3f57', '#1f2c3f', '#344761']);

  // Twin tall arched storm windows letting cool twilight sky show
  const winPositions = [205, 895];
  for (const wx of winPositions) {
    const wg = ctx.createLinearGradient(0, 74, 0, 300);
    wg.addColorStop(0, '#142b47');
    wg.addColorStop(0.7, '#2d587c');
    wg.addColorStop(1, '#5d849a');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.roundRect(wx, 78, 96, 206, [48, 48, 4, 4]);
    ctx.fill();

    ctx.strokeStyle = '#101826';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Window mullions
    ctx.beginPath();
    ctx.moveTo(wx + 48, 78);
    ctx.lineTo(wx + 48, 284);
    ctx.moveTo(wx, 174);
    ctx.lineTo(wx + 96, 174);
    ctx.stroke();
  }

  // Heavy oak bell-cradle beams across top & side posts
  ctx.fillStyle = '#3d2517';
  ctx.strokeStyle = '#180d07';
  ctx.lineWidth = 3;
  ctx.fillRect(0, 78, STAGE_WIDTH, 28);
  ctx.strokeRect(0, 78, STAGE_WIDTH, 28);
  ctx.fillRect(422, 106, 28, 316);
  ctx.strokeRect(422, 106, 28, 316);
  ctx.fillRect(830, 106, 28, 316);
  ctx.strokeRect(830, 106, 28, 316);

  // Left Loft Stairway descending
  ctx.fillStyle = '#182132';
  ctx.beginPath();
  ctx.roundRect(68, 208, 122, 214, [56, 56, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#4c5f7b';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let s = 0; s < 5; s += 1) {
    ctx.fillStyle = '#4b5a73';
    ctx.fillRect(76, 396 - s * 28, 106 - s * 10, 12);
  }

  // Right Lantern Hatch frame
  ctx.fillStyle = '#141e2e';
  ctx.strokeStyle = '#5a6e8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1022, 134, 150, 288, [70, 70, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Iron ladder rungs leading up to hatch
  ctx.strokeStyle = '#8b9bb3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1062, 170);
  ctx.lineTo(1062, 418);
  ctx.moveTo(1132, 170);
  ctx.lineTo(1132, 418);
  for (let r = 195; r < 410; r += 34) {
    ctx.moveTo(1062, r);
    ctx.lineTo(1132, r);
  }
  ctx.stroke();

  // Catwalk brass-trimmed stone gallery floor
  paintWoodPlanks(ctx, rng, 0, 418, STAGE_WIDTH, 196, ['#3a4457', '#323c4e', '#414d63'], 7);
  ctx.fillStyle = '#c89b4b';
  ctx.fillRect(0, 416, STAGE_WIDTH, 5);

  return canvas;
}

function buildLanternBackdrop() {
  const canvas = document.createElement('canvas');
  canvas.width = STAGE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  const ctx = canvas.getContext('2d');
  const rng = makeRng(404);

  // Expansive night storm sky seen through panoramic cupola
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#071121');
  sky.addColorStop(0.55, '#132847');
  sky.addColorStop(1, '#264568');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_WIDTH, 320);

  // Stars & drifting clouds
  ctx.fillStyle = '#f5efd6';
  for (let i = 0; i < 65; i += 1) {
    ctx.globalAlpha = 0.3 + rng() * 0.65;
    ctx.beginPath();
    ctx.arc(rng() * STAGE_WIDTH, 16 + rng() * 210, 0.8 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  paintCloudBands(
    ctx,
    rng,
    65,
    240,
    [
      'rgba(40, 74, 116, 0.38)',
      'rgba(62, 104, 144, 0.26)',
      'rgba(24, 48, 82, 0.4)',
    ],
    22,
  );

  // Moonlit ocean horizon seen below gallery rail
  const sea = ctx.createLinearGradient(0, 285, 0, 420);
  sea.addColorStop(0, '#1a3859');
  sea.addColorStop(1, '#0b182b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 285, STAGE_WIDTH, 135);

  // Distant rocky shoal reef
  ctx.fillStyle = '#132033';
  ctx.beginPath();
  ctx.moveTo(860, 305);
  ctx.quadraticCurveTo(915, 290, 965, 304);
  ctx.lineTo(985, 312);
  ctx.lineTo(845, 312);
  ctx.closePath();
  ctx.fill();

  // Iron & brass curved cupola window mullions
  ctx.strokeStyle = '#192434';
  ctx.lineWidth = 10;
  for (let mx = 140; mx < STAGE_WIDTH; mx += 200) {
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, 412);
    ctx.stroke();
  }
  ctx.fillStyle = '#202b3d';
  ctx.fillRect(0, 0, STAGE_WIDTH, 48);
  ctx.fillStyle = '#c89b4b';
  ctx.fillRect(0, 48, STAGE_WIDTH, 4);

  // Circular gallery stone parapet & floor
  ctx.fillStyle = '#2a374c';
  ctx.fillRect(0, 384, STAGE_WIDTH, 32);
  ctx.fillStyle = '#40506b';
  ctx.fillRect(0, 380, STAGE_WIDTH, 8);

  paintWoodPlanks(ctx, rng, 0, 416, STAGE_WIDTH, 198, ['#3a4457', '#30394a', '#434f65'], 6);
  ctx.fillStyle = '#d3a24a';
  ctx.fillRect(0, 414, STAGE_WIDTH, 4);

  // Left floor hatch leading down to Belltower
  ctx.fillStyle = '#182132';
  ctx.strokeStyle = '#8b9bb3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(78, 244, 126, 200, [58, 58, 4, 4]);
  ctx.fill();
  ctx.stroke();
  for (let r = 278; r < 438; r += 34) {
    ctx.beginPath();
    ctx.moveTo(106, r);
    ctx.lineTo(176, r);
    ctx.stroke();
  }

  return canvas;
}

function getBackdrop(roomId) {
  if (!backdropCache.has(roomId)) {
    if (roomId === 'pier') backdropCache.set(roomId, buildPierBackdrop());
    else if (roomId === 'loft') backdropCache.set(roomId, buildLoftBackdrop());
    else if (roomId === 'belltower') backdropCache.set(roomId, buildBelltowerBackdrop());
    else backdropCache.set(roomId, buildLanternBackdrop());
  }
  return backdropCache.get(roomId);
}

function drawSchooner(ctx, x, y, scale, time, litSignal) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.8) * 2.5);
  ctx.rotate(Math.sin(time * 1.4) * 0.03);
  ctx.scale(scale, scale);

  // Hull
  ctx.fillStyle = '#18202c';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(36, 0);
  ctx.lineTo(24, 12);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fill();

  // Two masts & sails
  ctx.strokeStyle = '#253145';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-10, -44);
  ctx.moveTo(14, 0);
  ctx.lineTo(14, -36);
  ctx.stroke();

  ctx.fillStyle = litSignal ? '#d7e2ec' : '#7b90a8';
  ctx.beginPath();
  ctx.moveTo(-8, -42);
  ctx.lineTo(8, -12);
  ctx.lineTo(-8, -8);
  ctx.closePath();
  ctx.moveTo(16, -34);
  ctx.lineTo(28, -10);
  ctx.lineTo(16, -8);
  ctx.closePath();
  ctx.fill();

  // Mast signal lanterns
  const lanternAlpha = litSignal ? 1 : 0.45;
  ctx.fillStyle = `rgba(255, 212, 102, ${lanternAlpha})`;
  ctx.beginPath();
  ctx.arc(-10, -44, litSignal ? 4.5 : 2.5, 0, Math.PI * 2);
  ctx.arc(14, -36, litSignal ? 4.5 : 2.5, 0, Math.PI * 2);
  ctx.fill();

  if (litSignal) {
    const glow = ctx.createRadialGradient(-10, -44, 2, -10, -44, 22);
    glow.addColorStop(0, 'rgba(255, 216, 114, 0.7)');
    glow.addColorStop(1, 'rgba(255, 216, 114, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-10, -44, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawHangingLantern(ctx, x, y, time, radius = 78) {
  const sway = Math.sin(time * 2.1 + x * 0.01) * 3;
  ctx.save();
  ctx.translate(x + sway, y);

  const halo = ctx.createRadialGradient(0, 10, 4, 0, 10, radius);
  halo.addColorStop(0, 'rgba(255, 206, 98, 0.55)');
  halo.addColorStop(0.45, 'rgba(244, 152, 56, 0.18)');
  halo.addColorStop(1, 'rgba(244, 152, 56, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 10, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1b2029';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 0);
  ctx.stroke();

  ctx.fillStyle = '#ffd573';
  ctx.strokeStyle = '#2c1e0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-9, 0, 18, 22, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#222b38';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(0, -7);
  ctx.lineTo(12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderPierDynamic(ctx, state, hoveredId, time) {
  const p = state.puzzles;

  // Animated sea waves & reflections
  ctx.save();
  for (let wy = 272; wy < 395; wy += 18) {
    ctx.strokeStyle = wy < 320 ? 'rgba(222, 165, 118, 0.28)' : 'rgba(130, 178, 218, 0.24)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let wx = 220; wx < STAGE_WIDTH; wx += 28) {
      const yOff = Math.sin(wx * 0.03 + time * 1.9 + wy) * 3;
      if (wx === 220) ctx.moveTo(wx, wy + yOff);
      else ctx.lineTo(wx, wy + yOff);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Distant schooner Amber Tern in open twilight channel
  drawSchooner(ctx, 405, 258, 0.88, time, p.beaconLit);

  // If beacon already lit, glow on distant lighthouse!
  if (p.beaconLit) {
    const glow = ctx.createRadialGradient(1144, 78, 4, 1144, 78, 95);
    glow.addColorStop(0, 'rgba(255, 232, 146, 0.95)');
    glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(1144, 78, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  // Swinging brass gear sign on iron wall bracket beside Watchmaker's Loft door
  ctx.save();
  ctx.strokeStyle = '#1d2430';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(202, 198);
  ctx.lineTo(234, 198);
  ctx.stroke();
  ctx.translate(228, 198);
  ctx.rotate(Math.sin(time * 1.6) * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 14);
  ctx.stroke();
  drawGearShape(ctx, 0, 22, 15, 11, 8, 3.5, '#e2b254', '#2b1b08', 0.2);
  ctx.restore();

  // Harbor Key hanging on Mooring Post if not taken yet
  if (!p.keyTaken) {
    ctx.save();
    const glow = ctx.createRadialGradient(264, 336, 2, 264, 336, 28);
    glow.addColorStop(0, 'rgba(255, 212, 116, 0.65)');
    glow.addColorStop(1, 'rgba(255, 212, 116, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(264, 336, 28, 0, Math.PI * 2);
    ctx.fill();

    // Iron peg & gleaming copper key
    ctx.fillStyle = '#e58e4c';
    ctx.strokeStyle = '#2e1608';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(264, 326, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(262, 333, 5, 22);
    ctx.strokeRect(262, 333, 5, 22);
    ctx.fillRect(267, 345, 7, 4);
    ctx.fillRect(267, 351, 5, 4);
    ctx.restore();
  }

  // Brass Tide-Gate Box mounted on stone bollard
  ctx.save();
  const bx = 524;
  const by = 312;
  ctx.fillStyle = p.tideBoxOpened ? '#6d502b' : '#b7863b';
  ctx.strokeStyle = '#241709';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bx, by, 88, 74, 7);
  ctx.fill();
  ctx.stroke();

  // Brass straps & clover keyhole
  ctx.fillStyle = '#e4b75d';
  ctx.fillRect(bx + 6, by + 12, 76, 7);
  ctx.fillRect(bx + 6, by + 56, 76, 7);

  if (p.tideBoxOpened) {
    // Open interior dark recess
    ctx.fillStyle = '#181e2b';
    ctx.fillRect(bx + 12, by + 22, 64, 30);
  } else {
    // Clover keyhole plate
    ctx.fillStyle = '#f2cc76';
    ctx.beginPath();
    ctx.arc(bx + 44, by + 38, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#151c28';
    ctx.beginPath();
    ctx.arc(bx + 44, by + 36, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx + 42, by + 38, 4, 7);
  }
  ctx.restore();

  // Barnacle Tide-Bell hanging from pier crane
  ctx.save();
  ctx.translate(996, 268);
  ctx.rotate(Math.sin(time * 1.4) * 0.04);

  // Iron crown yoke & hanging hook
  ctx.fillStyle = '#2c3544';
  ctx.fillRect(-16, 4, 32, 11);

  // Verdigris bronze bell silhouette
  const bellGrad = ctx.createLinearGradient(-34, 10, 34, 90);
  bellGrad.addColorStop(0, '#7cb29e');
  bellGrad.addColorStop(0.55, '#4b7a6d');
  bellGrad.addColorStop(1, '#29453e');
  ctx.fillStyle = bellGrad;
  ctx.strokeStyle = '#12211e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(32, 24, 38, 86);
  ctx.lineTo(47, 99);
  ctx.lineTo(-47, 99);
  ctx.lineTo(-38, 86);
  ctx.quadraticCurveTo(-32, 24, 0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bell collar rib, clapper & encrusted sea-barnacles
  ctx.fillStyle = '#d4a34b';
  ctx.fillRect(-38, 84, 76, 4);
  ctx.fillStyle = '#8b6a32';
  ctx.beginPath();
  ctx.arc(0, 101, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cad9ce';
  for (const [bx2, by2, br] of [[-26, 76, 4], [-19, 82, 3], [24, 68, 4.2], [31, 80, 3.2]]) {
    ctx.beginPath();
    ctx.arc(bx2, by2, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved Wave rune & notches visible on bell
  ctx.fillStyle = '#e5f7ee';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('≈', 0, 56);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('II · V · I', 0, 77);
  ctx.restore();

  // Warm pier storm lanterns
  drawHangingLantern(ctx, 212, 186, time, 74);
  drawHangingLantern(ctx, 568, 250, time, 96);

  // Keeper Maris standing on pier
  drawMaris(ctx, 800, 466, time, -1, hoveredId === 'maris');
}

function renderLoftDynamic(ctx, state, hoveredId, time) {
  const p = state.puzzles;

  // Swinging grandfather clock pendulum
  ctx.save();
  ctx.translate(277, 232);
  ctx.rotate(Math.sin(time * 2.2) * 0.14);
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 92);
  ctx.stroke();
  ctx.fillStyle = '#f2cc6c';
  ctx.beginPath();
  ctx.arc(0, 96, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Warm glow under green banker's lamp
  const lampGlow = ctx.createRadialGradient(517, 294, 8, 517, 320, 165);
  lampGlow.addColorStop(0, 'rgba(255, 219, 124, 0.42)');
  lampGlow.addColorStop(1, 'rgba(255, 195, 90, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(517, 320, 165, 0, Math.PI * 2);
  ctx.fill();

  // Resonance Cloche on left of workbench
  ctx.save();
  const cx = 418;
  const cy = 322;
  // Brass pedestal
  ctx.fillStyle = '#c89742';
  ctx.strokeStyle = '#291a08';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 38, cy - 4, 76, 12, 4);
  ctx.fill();
  ctx.stroke();

  if (!p.prismTaken) {
    // Glowing turquoise Salt-Glass Prism inside glass dome
    const glow = ctx.createRadialGradient(cx, cy - 32, 4, cx, cy - 32, 46);
    glow.addColorStop(0, 'rgba(116, 248, 232, 0.7)');
    glow.addColorStop(1, 'rgba(116, 248, 232, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 32, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8ef5e9';
    ctx.strokeStyle = '#18444a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 52);
    ctx.lineTo(cx + 14, cy - 28);
    ctx.lineTo(cx + 9, cy - 8);
    ctx.lineTo(cx - 9, cy - 8);
    ctx.lineTo(cx - 14, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Translucent glass cloche dome
  ctx.fillStyle = 'rgba(195, 238, 245, 0.22)';
  ctx.strokeStyle = p.prismTaken ? 'rgba(195, 238, 245, 0.45)' : 'rgba(220, 250, 255, 0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - 28, cy - 66, 56, 62, [28, 28, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Chime Blueprint Scroll pinned to corkboard
  ctx.save();
  const bx = 812;
  const by = 168;
  ctx.fillStyle = '#ead8b1';
  ctx.strokeStyle = '#3d2a16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, 116, 118, 4);
  ctx.fill();
  ctx.stroke();

  // Blueprint header & harmonic glyph sequence
  ctx.fillStyle = '#253954';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STORM CADENCE', bx + 58, by + 24);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#1c4d59';
  ctx.fillText('≈  ☾  ✦', bx + 58, by + 64);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#4c3824';
  ctx.fillText('I: Wave · II: Moon', bx + 58, by + 90);
  ctx.fillText('III: Beacon · 432 Hz', bx + 58, by + 106);

  // Brass pins
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(bx + 10, by + 10, 4, 0, Math.PI * 2);
  ctx.arc(bx + 106, by + 10, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Watchmaker Orin beside bench
  drawOrin(ctx, 642, 412, time, hoveredId === 'orin');
}

function renderBelltowerDynamic(ctx, state, hoveredId, time) {
  const p = state.puzzles;
  const gearSpin = p.escapementFitted ? time * 0.9 : 0;

  // Background clockwork gear train
  drawGearShape(ctx, 320, 282, 54, 42, 12, 12, '#8b6a32', '#1d150a', gearSpin);
  drawGearShape(ctx, 404, 212, 38, 29, 9, 8, '#a67d39', '#1d150a', -gearSpin * 1.33);
  drawGearShape(ctx, 886, 250, 48, 37, 11, 10, '#8f6c33', '#1d150a', gearSpin * 0.85);

  // Escapement Socket housing on left
  ctx.save();
  ctx.fillStyle = '#1d2738';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(262, 230, 116, 108, 12);
  ctx.fill();
  ctx.stroke();

  if (p.escapementFitted) {
    drawGearShape(ctx, 320, 284, 40, 30, 10, 8, '#f0c45e', '#2d1c07', gearSpin * 1.4);
  } else {
    // Empty bronze spindle waiting for gear
    ctx.fillStyle = '#735425';
    ctx.beginPath();
    ctx.arc(320, 284, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(320, 284, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Great Salt-Glass Bell suspended in center cradle
  ctx.save();
  const bellSway = p.bellRung ? Math.sin(time * 2.6) * 0.08 : 0;
  ctx.translate(640, 104);
  ctx.rotate(bellSway);

  if (p.bellRung) {
    // Expanding golden harmonic wave rings
    for (let r = 0; r < 2; r += 1) {
      const wavePhase = ((time * 0.7 + r * 0.5) % 1);
      ctx.strokeStyle = `rgba(124, 232, 220, ${(1 - wavePhase) * 0.55})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 118, 70 + wavePhase * 90, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Bell yoke & translucent sea-glass bell body
  ctx.fillStyle = '#b7883a';
  ctx.fillRect(-36, 0, 72, 14);

  const glassGrad = ctx.createRadialGradient(-18, 88, 10, 0, 108, 98);
  glassGrad.addColorStop(0, p.bellRung ? '#c9fff6' : '#80dcd2');
  glassGrad.addColorStop(0.55, p.bellRung ? '#5bc7bd' : '#3d8f8b');
  glassGrad.addColorStop(1, '#1d5254');

  ctx.fillStyle = glassGrad;
  ctx.strokeStyle = p.bellRung ? '#ffe59c' : '#d5a852';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.quadraticCurveTo(60, 32, 70, 152);
  ctx.lineTo(86, 178);
  ctx.lineTo(-86, 178);
  ctx.lineTo(-70, 152);
  ctx.quadraticCurveTo(-60, 32, 0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass clapper & harmonic band
  ctx.fillStyle = '#e9bd62';
  ctx.fillRect(-72, 142, 144, 7);
  ctx.beginPath();
  ctx.arc(0, 182, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Three Harmonic Drum Pedestals
  const drumXs = [476, 640, 804];
  const aligned = areDialsAligned(p);
  for (let i = 0; i < 3; i += 1) {
    const dx = drumXs[i];
    const dy = 388;
    const glyph = GLYPHS[p.dials[i]];
    const isMatched = p.dials[i] === i;

    ctx.save();
    ctx.fillStyle = aligned ? '#1c3e45' : '#182334';
    ctx.strokeStyle = isMatched ? '#7ce8dc' : '#c89b4b';
    ctx.lineWidth = isMatched ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(dx - 38, dy - 38, 76, 76, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isMatched ? '#aef9f0' : '#ffe39c';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(glyph.symbol, dx, dy - 4);

    ctx.fillStyle = '#b3c6dc';
    ctx.font = 'bold 11px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(glyph.name.toUpperCase(), dx, dy + 25);
    ctx.restore();
  }

  // Lantern Room Hatch gate state
  if (!p.bellRung) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 27, 40, 0.85)';
    ctx.strokeStyle = '#9eaec2';
    ctx.lineWidth = 4;
    ctx.fillRect(1038, 224, 118, 12);
    ctx.strokeRect(1038, 224, 118, 12);
    ctx.fillStyle = '#d96f4a';
    ctx.beginPath();
    ctx.arc(1097, 230, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    const hatchGlow = ctx.createRadialGradient(1097, 175, 10, 1097, 175, 95);
    hatchGlow.addColorStop(0, 'rgba(255, 226, 144, 0.52)');
    hatchGlow.addColorStop(1, 'rgba(255, 226, 144, 0)');
    ctx.fillStyle = hatchGlow;
    ctx.beginPath();
    ctx.arc(1097, 175, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHangingLantern(ctx, 130, 198, time, 68);
  if (hoveredId === 'salt_bell') {
    // Soft golden highlight shimmer around bell
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 224, 134, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 232, 106, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function renderLanternDynamic(ctx, state, hoveredId, time) {
  const p = state.puzzles;

  // Animated night sea waves below gallery
  ctx.save();
  for (let wy = 304; wy < 380; wy += 18) {
    ctx.strokeStyle = p.beaconLit ? 'rgba(255, 218, 128, 0.3)' : 'rgba(130, 174, 218, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let wx = 40; wx < STAGE_WIDTH - 40; wx += 32) {
      const yOff = Math.sin(wx * 0.025 + time * 2 + wy) * 2.5;
      if (wx === 40) ctx.moveTo(wx, wy + yOff);
      else ctx.lineTo(wx, wy + yOff);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Schooner Amber Tern riding inside the beam past the shoal
  drawSchooner(ctx, 955, 296, 1.04, time, p.beaconLit);

  // Volumetric golden lighthouse beam when lit!
  if (p.beaconLit) {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(628, 224, 1240, 312);
    beamGrad.addColorStop(0, 'rgba(255, 238, 165, 0.85)');
    beamGrad.addColorStop(0.45, 'rgba(255, 215, 112, 0.42)');
    beamGrad.addColorStop(1, 'rgba(255, 215, 112, 0.05)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(628, 206);
    ctx.lineTo(1280, 248);
    ctx.lineTo(1280, 368);
    ctx.lineTo(628, 244);
    ctx.closePath();
    ctx.fill();

    // Reverse secondary scatter beam left
    const leftGrad = ctx.createLinearGradient(628, 224, 0, 260);
    leftGrad.addColorStop(0, 'rgba(140, 244, 232, 0.36)');
    leftGrad.addColorStop(1, 'rgba(140, 244, 232, 0)');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(628, 210);
    ctx.lineTo(0, 186);
    ctx.lineTo(0, 286);
    ctx.lineTo(628, 242);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Fresnel Beacon Cradle in center of cupola
  ctx.save();
  const fx = 628;
  const fy = 228;

  // Pedestal base
  ctx.fillStyle = '#634822';
  ctx.strokeStyle = '#1f150a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(fx - 54, 308, 108, 106, 8);
  ctx.fill();
  ctx.stroke();

  // Outer brass concentric Fresnel lens rings
  ctx.strokeStyle = '#d9a84c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(fx, fy, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = p.beaconLit ? 'rgba(255, 235, 165, 0.32)' : 'rgba(150, 212, 224, 0.16)';
  ctx.beginPath();
  ctx.arc(fx, fy, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ecc268';
  ctx.lineWidth = 3;
  for (const r of [68, 50]) {
    ctx.beginPath();
    ctx.arc(fx, fy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (!p.shutterOpened) {
    // Closed bronze storm shutter with clover lock
    ctx.fillStyle = '#5c4932';
    ctx.strokeStyle = '#241a0d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx, fy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e4b354';
    ctx.beginPath();
    ctx.arc(fx, fy, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.beaconLit) {
    // Blazing turquoise-and-gold Salt-Glass Prism
    const aura = ctx.createRadialGradient(fx, fy, 4, fx, fy, 92);
    aura.addColorStop(0, 'rgba(255, 252, 220, 0.96)');
    aura.addColorStop(0.4, 'rgba(130, 248, 232, 0.65)');
    aura.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(fx, fy, 92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c9fff6';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 34);
    ctx.lineTo(fx + 22, fy - 4);
    ctx.lineTo(fx + 14, fy + 26);
    ctx.lineTo(fx - 14, fy + 26);
    ctx.lineTo(fx - 22, fy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Open glowing empty prism socket
    ctx.fillStyle = 'rgba(116, 236, 220, 0.25)';
    ctx.strokeStyle = '#7ce8dc';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(fx, fy, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Signal Telescope on brass tripod (right)
  ctx.save();
  ctx.strokeStyle = '#6c4926';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1118, 314);
  ctx.lineTo(1082, 412);
  ctx.moveTo(1118, 314);
  ctx.lineTo(1120, 412);
  ctx.moveTo(1118, 314);
  ctx.lineTo(1154, 412);
  ctx.stroke();

  ctx.translate(1118, 306);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#dfa94a';
  ctx.strokeStyle = '#2d1c07';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-42, -9, 86, 18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#92eef0';
  ctx.fillRect(38, -7, 8, 14);
  ctx.restore();

  // Keeper Maris in Lantern Room
  drawMaris(ctx, 860, 466, time, -1, hoveredId === 'maris_lantern');
}

export function drawTopHud(ctx, state) {
  ctx.save();
  const room = ROOMS[state.currentRoom];

  // Top-left Title + Scene Nameplate pill
  ctx.fillStyle = 'rgba(11, 18, 30, 0.86)';
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(16, 12, 428, 38, 19);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('The Salt-Glass Bell', 34, 31);

  ctx.fillStyle = '#536785';
  ctx.fillText('|', 194, 31);

  ctx.fillStyle = '#8ef0e4';
  ctx.font = 'bold 14px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(room.name, 210, 31);

  // Top-right compact utility pills
  const buttons = [
    { id: 'hotspots', label: state.showHotspots ? '[H] Hotspots: ON' : '[H] Hotspots', active: state.showHotspots, x: 806, w: 146 },
    { id: 'journal', label: '[J] Clues', active: state.journalOpen, x: 962, w: 94 },
    { id: 'sound', label: state.audio.isMuted() ? '[M] Muted' : '[M] Sound', active: !state.audio.isMuted(), x: 1066, w: 98 },
    { id: 'reset', label: 'Restart', active: false, x: 1174, w: 88 },
  ];

  ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const btn of buttons) {
    ctx.fillStyle = btn.active ? 'rgba(34, 52, 78, 0.94)' : 'rgba(11, 18, 30, 0.86)';
    ctx.strokeStyle = btn.active ? '#ffd166' : '#536785';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(btn.x, 12, btn.w, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = btn.active ? '#ffe8a8' : '#c6d5e6';
    ctx.fillText(btn.label, btn.x + btn.w / 2, 29.5);
  }

  // Non-blocking Finale Plaque when beacon is lit (leaves painted scene completely visible!)
  if (state.victory) {
    ctx.fillStyle = 'rgba(13, 24, 38, 0.92)';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(458, 12, 336, 44, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Mystery Complete!', 476, 28);
    ctx.fillStyle = '#bfeae4';
    ctx.font = '12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('The Amber Tern clears the reef.', 476, 45);

    // Play Again pill button inside plaque
    ctx.fillStyle = '#d3a24a';
    ctx.beginPath();
    ctx.roundRect(692, 19, 90, 30, 8);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#121926';
    ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Play Again', 737, 34.5);
  }

  ctx.restore();
}

export function renderRoomScene(ctx, state, hoveredId) {
  const backdrop = getBackdrop(state.currentRoom);
  ctx.drawImage(backdrop, 0, 0);

  if (state.currentRoom === 'pier') {
    renderPierDynamic(ctx, state, hoveredId, state.time);
  } else if (state.currentRoom === 'loft') {
    renderLoftDynamic(ctx, state, hoveredId, state.time);
  } else if (state.currentRoom === 'belltower') {
    renderBelltowerDynamic(ctx, state, hoveredId, state.time);
  } else {
    renderLanternDynamic(ctx, state, hoveredId, state.time);
  }

  // Subtle floating dust / sea-mist motes
  ctx.save();
  ctx.fillStyle = state.currentRoom === 'loft' ? 'rgba(255, 224, 148, 0.28)' : 'rgba(198, 228, 245, 0.22)';
  for (let m = 0; m < 16; m += 1) {
    const mx = ((m * 117 + state.time * (14 + (m % 4) * 4)) % (STAGE_WIDTH + 40)) - 20;
    const my = 80 + ((m * 71) % 360) + Math.sin(state.time * 1.3 + m) * 10;
    ctx.beginPath();
    ctx.arc(mx, my, 1.4 + (m % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Draw Wren on walkable stage
  drawWren(ctx, state.wren, state.time, 1, state.inventory.selectedId);
}
