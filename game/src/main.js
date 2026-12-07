// Game bootstrap, responsive 1280x720 canvas scaling, mouse and keyboard input
// dispatch, fixed-step simulation loop, and deterministic ?shot runner.

import { PointAndClickEngine } from './engine.js';
import { STAGE_HEIGHT, STAGE_WIDTH } from './rooms.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const context = canvas.getContext('2d');

const view = { scale: 1, x: 0, y: 0 };

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(window.innerWidth * dpr));
  const h = Math.max(1, Math.round(window.innerHeight * dpr));
  canvas.width = w;
  canvas.height = h;
  view.scale = Math.min(w / STAGE_WIDTH, h / STAGE_HEIGHT);
  view.x = (w - STAGE_WIDTH * view.scale) / 2;
  view.y = (h - STAGE_HEIGHT * view.scale) / 2;
}

function toStageCoords(clientX, clientY) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * dpr;
  const py = (clientY - rect.top) * dpr;
  return {
    x: (px - view.x) / view.scale,
    y: (py - view.y) / view.scale,
  };
}

function drawFrame(engine) {
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.fillStyle = '#070b13';
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  context.beginPath();
  context.rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  context.clip();
  engine.render(context);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

const engine = new PointAndClickEngine(announce);
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function runShotMode(name) {
  stageShot(name, engine);
  let frames = 0;
  function paint() {
    drawFrame(engine);
    frames += 1;
    if (frames < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runLiveGame() {
  canvas.addEventListener('pointermove', (event) => {
    const pt = toStageCoords(event.clientX, event.clientY);
    engine.setPointer(pt.x, pt.y);
  });

  canvas.addEventListener('pointerleave', () => {
    engine.pointer.visible = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pt = toStageCoords(event.clientX, event.clientY);
    engine.handleClick(pt.x, pt.y, event.button);
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  window.addEventListener('keydown', (event) => {
    if (engine.handleKeyDown(event.code)) {
      event.preventDefault();
    }
  });

  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      engine.step(STEP);
      accumulator -= STEP;
    }
    drawFrame(engine);
  }

  requestAnimationFrame(frame);
}

if (shotName) runShotMode(shotName);
else runLiveGame();
