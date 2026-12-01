// Glowmoth Garden — entry point and fixed-timestep game loop.
// One clear job: wire input, audio, world and renderer together, run the loop,
// and stage deterministic screenshot states from the URL when asked.

import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { readShotParams, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const input = createInput(canvas);
const audio = createAudio();
const { shot, seed } = readShotParams();
const worldApi = createWorld(seed);
const { world } = worldApi;
const { render } = createRenderer(canvas);

const staged = stageShot(worldApi, shot);
if (staged) {
  // A staged shot renders its frozen tableau once, then keeps the garden
  // breathing (fireflies, twinkle) without advancing play.
  worldApi.update(0.016, input, audio);
  render(world);
}

const STEP = 1 / 60;
let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!staged) {
    if (input.consumePause()) worldApi.togglePause();
    acc += dt;
    while (acc >= STEP) {
      worldApi.update(STEP, input, audio);
      acc -= STEP;
    }
    render(world);
  } else {
    // Keep the tableau alive visually: one slow update per frame is enough
    // to shimmer the fireflies without moving the staged entities.
    world.time += dt;
    render(world);
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', () => audio.unlock());
window.addEventListener('keydown', () => audio.unlock());
requestAnimationFrame(frame);
