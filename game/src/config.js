// Glowmoth Garden — tuning, palette and arena constants.
// One clear job: every number the rest of the game reads lives here.

export const ARENA = { width: 1280, height: 720, floorY: 648 };

export const PALETTE = {
  skyTop: '#131a4a',
  skyMid: '#1d2a63',
  skyLow: '#2c3a7d',
  ground: '#14261c',
  groundGlow: '#1e4d33',
  flowerPetal: '#ff7ab8',
  flowerCore: '#ffd94d',
  mothBody: '#ffe9a8',
  mothWing: '#ffd94d',
  mothGlow: '#fff3b0',
  nectar: '#7df9d4',
  nectarCore: '#eafff6',
  goldenNectar: '#ffc93d',
  bat: '#3a2b52',
  batWing: '#5b3f7d',
  batEye: '#ff5d73',
  thorn: '#8a5a2b',
  hudText: '#f2f5ff',
  hudDim: '#aab6e6',
  danger: '#ff5d73',
  combo: '#ffb347',
};

export const MOTH = {
  radius: 20,
  accel: 2600,
  maxSpeed: 430,
  friction: 0.86,
  dashSpeed: 780,
  dashTime: 0.16,
  dashCooldown: 0.9,
  invulnerableTime: 1.6,
};

export const SCORING = {
  nectar: 10,
  goldenNectar: 50,
  comboStep: 5, // every 5 chained pickups add +1x to the multiplier
  comboWindow: 2.2, // seconds to keep the chain alive between pickups
  waveClearBonus: 100,
  nearMiss: 15,
};

export const WAVES = {
  // wave n: nectar to collect, bats alive at once, bat speed, spawn gap
  baseNectar: 8,
  nectarPerWave: 3,
  baseBats: 1,
  batsPerWave: 1,
  maxBats: 7,
  batSpeedBase: 95,
  batSpeedPerWave: 14,
  spawnGapBase: 1.15,
  spawnGapMin: 0.45,
};

export const LIVES = { start: 3, max: 5 };

export const SHOTS = { seed: 20261201 };
