// Screenshot demo states for Glowmoth Garden.
// One clear job: read ?shot=<start|play|wave|end>&seed=<n> and stage the world
// into a fixed, deterministic tableau for the maker's screenshots.
// Live play never uses a shot: without the parameter the game starts at title.

import { SHOTS } from './config.js';

export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || SHOTS.seed);
  return { shot, seed: Number.isFinite(seed) ? seed : SHOTS.seed };
}

export function stageShot(worldApi, shot) {
  // Returns false when no shot was asked for, so live play starts at title.
  if (!shot) return false;
  worldApi.applyShot(shot);
  return true;
}
