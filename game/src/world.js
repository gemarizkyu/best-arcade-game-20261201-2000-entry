// World simulation for Glowmoth Garden.
// One clear job: the moth, nectar, thorn-bats, waves, collisions and scoring.
// No drawing here — render.js owns every pixel.

import { ARENA, MOTH, SCORING, WAVES, LIVES } from './config.js';
import { makeRng, range, chance } from './random.js';

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    state: 'title', // title | playing | waveclear | gameover
    paused: false,
    time: 0,
    wave: 1,
    score: 0,
    best: 0,
    lives: LIVES.start,
    combo: 0,
    comboTimer: 0,
    nectarLeft: 0,
    nectarTarget: 0,
    waveTimer: 0,
    spawnTimer: 0,
    batsSpawned: 0,
    shake: 0,
    flash: 0,
    banner: '',
    bannerTimer: 0,
    moth: freshMoth(),
    nectars: [],
    bats: [],
    particles: [],
    floats: [],
    flowers: [],
    fireflies: [],
    stars: [],
  };

  function freshMoth() {
    return {
      x: ARENA.width / 2, y: ARENA.height - 150,
      vx: 0, vy: 0, angle: -Math.PI / 2,
      dashTime: 0, dashCooldown: 0, invulnerable: 0,
      flap: 0, trail: [],
    };
  }

  // Decorative garden, fixed by the seed so screenshots are reproducible.
  for (let i = 0; i < 90; i++) {
    world.stars.push({ x: rng() * ARENA.width, y: rng() * 420, r: range(rng, 0.6, 2.2), tw: range(rng, 0, 6.28) });
  }
  for (let i = 0; i < 26; i++) {
    world.flowers.push({
      x: range(rng, 30, ARENA.width - 30), y: range(rng, ARENA.floorY + 8, ARENA.height - 14),
      size: range(rng, 9, 20), hue: rng(), sway: range(rng, 0, 6.28),
    });
  }
  for (let i = 0; i < 34; i++) {
    world.fireflies.push({ x: rng() * ARENA.width, y: range(rng, 60, 560), r: range(rng, 1.2, 2.6), phase: range(rng, 0, 6.28), speed: range(rng, 0.3, 1.1) });
  }

  function spawnNectar(golden) {
    const margin = 60;
    world.nectars.push({
      x: range(rng, margin, ARENA.width - margin),
      y: range(rng, 90, ARENA.floorY - 90),
      r: golden ? 15 : 11,
      golden: !!golden,
      bob: range(rng, 0, 6.28),
      born: world.time,
    });
  }

  function nectarTargetFor(wave) {
    return WAVES.baseNectar + (wave - 1) * WAVES.nectarPerWave;
  }

  function batsAliveFor(wave) {
    return Math.min(WAVES.baseBats + (wave - 1) * WAVES.batsPerWave, WAVES.maxBats);
  }

  function spawnBat() {
    const speed = WAVES.batSpeedBase + (world.wave - 1) * WAVES.batSpeedPerWave;
    const fromLeft = chance(rng, 0.5);
    world.bats.push({
      x: fromLeft ? -40 : ARENA.width + 40,
      y: range(rng, 80, ARENA.floorY - 120),
      vx: (fromLeft ? 1 : -1) * range(rng, speed * 0.8, speed * 1.25),
      vy: range(rng, -30, 30),
      r: range(rng, 17, 24),
      flap: range(rng, 0, 6.28),
      dive: range(rng, 2.5, 6),
      scored: false,
    });
    world.batsSpawned++;
  }

  function startWave(wave) {
    world.wave = wave;
    world.nectarTarget = nectarTargetFor(wave);
    world.nectarLeft = world.nectarTarget;
    world.nectars = [];
    world.bats = [];
    world.batsSpawned = 0;
    world.spawnTimer = 0.8;
    world.waveTimer = 0;
    const goldenCount = wave >= 2 ? 2 : 1;
    for (let i = 0; i < world.nectarTarget; i++) spawnNectar(i < goldenCount);
    world.banner = wave === 1 ? 'WAVE 1 — GATHER THE NECTAR' : `WAVE ${wave}`;
    world.bannerTimer = 2.2;
  }

  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const s = range(rng, speed * 0.3, speed);
      world.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: range(rng, 0.35, 0.8), maxLife: 0.8, r: range(rng, 2, 4.5), color,
      });
    }
  }

  function addFloat(x, y, text, color) {
    world.floats.push({ x, y, text, color, life: 1.1 });
  }

  function collectNectar(n, index) {
    world.nectars.splice(index, 1);
    world.nectarLeft--;
    world.combo++;
    world.comboTimer = SCORING.comboWindow;
    const mult = 1 + Math.floor(world.combo / SCORING.comboStep);
    const pts = (n.golden ? SCORING.goldenNectar : SCORING.nectar) * mult;
    world.score += pts;
    burst(n.x, n.y, n.golden ? '#ffc93d' : '#7df9d4', n.golden ? 22 : 12, 180);
    addFloat(n.x, n.y - 18, `+${pts}`, n.golden ? '#ffc93d' : '#7df9d4');
    return n.golden;
  }

  function hurtMoth(bat) {
    if (world.moth.invulnerable > 0 || world.moth.dashTime > 0) return false;
    world.lives--;
    world.combo = 0;
    world.comboTimer = 0;
    world.moth.invulnerable = MOTH.invulnerableTime;
    world.moth.vx = (world.moth.x < bat.x ? -1 : 1) * 320;
    world.moth.vy = -220;
    world.shake = 0.45;
    world.flash = 0.35;
    burst(world.moth.x, world.moth.y, '#ff5d73', 20, 240);
    if (world.lives <= 0) {
      world.state = 'gameover';
      world.best = Math.max(world.best, world.score);
    }
    return true;
  }

  function updatePlaying(dt, input, audio) {
    const m = world.moth;
    world.waveTimer += dt;

    // R restarts instantly from anywhere in play — arcade feel.
    if (input.consumeRestart()) {
      world.score = 0;
      world.lives = LIVES.start;
      world.combo = 0;
      world.moth = freshMoth();
      startWave(1);
      return;
    }

    // Steering: keyboard vector, or glide toward the mouse.
    let ax = 0, ay = 0;
    if (input.moveX !== 0 || input.moveY !== 0) {
      ax = input.moveX * MOTH.accel;
      ay = input.moveY * MOTH.accel;
    } else if (input.mouseActive) {
      const dx = input.mouseX - m.x;
      const dy = input.mouseY - m.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        ax = (dx / d) * MOTH.accel * Math.min(1, d / 140);
        ay = (dy / d) * MOTH.accel * Math.min(1, d / 140);
      }
    }
    m.vx += ax * dt;
    m.vy += ay * dt;
    m.vx *= Math.pow(MOTH.friction, dt * 60);
    m.vy *= Math.pow(MOTH.friction, dt * 60);
    const sp = Math.hypot(m.vx, m.vy);
    if (sp > MOTH.maxSpeed) { m.vx = (m.vx / sp) * MOTH.maxSpeed; m.vy = (m.vy / sp) * MOTH.maxSpeed; }

    // Dash: a short burst in the current direction of travel.
    m.dashCooldown = Math.max(0, m.dashCooldown - dt);
    if (input.consumeDash() && m.dashCooldown <= 0 && sp > 40) {
      m.dashTime = MOTH.dashTime;
      m.dashCooldown = MOTH.dashCooldown;
      m.vx = (m.vx / sp) * MOTH.dashSpeed;
      m.vy = (m.vy / sp) * MOTH.dashSpeed;
      audio.dash();
      burst(m.x, m.y, '#fff3b0', 10, 120);
    }
    if (m.dashTime > 0) m.dashTime -= dt;
    m.invulnerable = Math.max(0, m.invulnerable - dt);

    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.x = Math.max(24, Math.min(ARENA.width - 24, m.x));
    m.y = Math.max(56, Math.min(ARENA.floorY - 16, m.y));
    if (sp > 30) m.angle = Math.atan2(m.vy, m.vx);
    m.flap += dt * (6 + sp / 60);
    m.trail.push({ x: m.x, y: m.y });
    if (m.trail.length > 14) m.trail.shift();

    // Nectar bobbing and pickup.
    for (let i = world.nectars.length - 1; i >= 0; i--) {
      const n = world.nectars[i];
      n.bob += dt * 2.4;
      const dx = m.x - n.x;
      const dy = m.y - (n.y + Math.sin(n.bob) * 5);
      if (dx * dx + dy * dy < (MOTH.radius + n.r + 6) * (MOTH.radius + n.r + 6)) {
        const golden = collectNectar(n, i);
        if (golden) audio.golden(); else audio.collect(world.combo);
      }
    }

    // Combo decay.
    if (world.comboTimer > 0) {
      world.comboTimer -= dt;
      if (world.comboTimer <= 0) world.combo = 0;
    }

    // Bats: spawn up to the wave's alive count, then hunt the moth.
    world.spawnTimer -= dt;
    const alive = batsAliveFor(world.wave);
    if (world.spawnTimer <= 0 && world.bats.length < alive && world.batsSpawned < alive + world.wave * 2) {
      spawnBat();
      const gap = Math.max(WAVES.spawnGapMin, WAVES.spawnGapBase - world.wave * 0.06);
      world.spawnTimer = gap * range(rng, 0.7, 1.3);
    }
    for (let i = world.bats.length - 1; i >= 0; i--) {
      const b = world.bats[i];
      b.flap += dt * 9;
      b.dive -= dt;
      const dx = m.x - b.x;
      const dy = m.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      // Drift toward the moth, plus a sine wobble so paths stay readable.
      b.vx += (dx / d) * 55 * dt;
      b.vy += (dy / d) * 55 * dt + Math.sin(world.time * 2 + b.flap) * 22 * dt;
      const bs = Math.hypot(b.vx, b.vy);
      const cap = WAVES.batSpeedBase + world.wave * WAVES.batSpeedPerWave + 60;
      if (bs > cap) { b.vx = (b.vx / bs) * cap; b.vy = (b.vy / bs) * cap; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.y = Math.max(70, Math.min(ARENA.floorY - 40, b.y));
      // Near miss: a bat that swoops close without touching pays for risk.
      if (!b.scored && d < MOTH.radius + b.r + 26 && d > MOTH.radius + b.r) {
        b.scored = true;
        world.score += SCORING.nearMiss;
        addFloat(m.x, m.y - 30, `NEAR MISS +${SCORING.nearMiss}`, '#ffb347');
      }
      if (d < MOTH.radius + b.r - 4) {
        if (hurtMoth(b)) {
          audio.hit();
          if (world.state === 'gameover') audio.gameOver();
        }
        world.bats.splice(i, 1);
        burst(b.x, b.y, '#5b3f7d', 14, 200);
      } else if (b.x < -80 || b.x > ARENA.width + 80) {
        world.bats.splice(i, 1);
      }
    }

    // Wave cleared: bonus, then the next wave.
    if (world.nectarLeft <= 0 && world.state === 'playing') {
      const bonus = SCORING.waveClearBonus * world.wave;
      world.score += bonus;
      world.state = 'waveclear';
      world.waveTimer = 0;
      world.banner = `WAVE ${world.wave} CLEAR  +${bonus}`;
      world.bannerTimer = 2.4;
      audio.waveClear();
      burst(m.x, m.y, '#ffd94d', 30, 260);
    }
  }

  function update(dt, input, audio) {
    world.time += dt;
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);
    if (world.flash > 0) world.flash = Math.max(0, world.flash - dt);
    if (world.bannerTimer > 0) world.bannerTimer -= dt;
    for (let i = world.particles.length - 1; i >= 0; i--) {
      const p = world.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      if (p.life <= 0) world.particles.splice(i, 1);
    }
    for (let i = world.floats.length - 1; i >= 0; i--) {
      const f = world.floats[i];
      f.life -= dt;
      f.y -= 34 * dt;
      if (f.life <= 0) world.floats.splice(i, 1);
    }
    for (const f of world.fireflies) {
      f.phase += dt * f.speed;
      f.x += Math.sin(f.phase * 0.7) * 12 * dt;
      f.y += Math.cos(f.phase * 0.5) * 8 * dt;
    }

    if (world.state === 'title') {
      // Idle drift on the title screen so the garden feels alive.
      world.moth.x = ARENA.width / 2 + Math.sin(world.time * 0.5) * 120;
      world.moth.y = 380 + Math.sin(world.time * 0.9) * 26;
      world.moth.flap += dt * 7;
      if (input.consumeAnyKey()) {
        audio.unlock();
        audio.click();
        world.state = 'playing';
        world.score = 0;
        world.lives = LIVES.start;
        world.combo = 0;
        world.moth = freshMoth();
        startWave(1);
      }
      return;
    }
    if (world.state === 'waveclear') {
      if (world.waveTimer > 2.4) {
        world.state = 'playing';
        startWave(world.wave + 1);
      }
      return;
    }
    if (world.state === 'gameover') {
      if (input.consumeRestart() || input.consumeAnyKey()) {
        audio.click();
        world.state = 'playing';
        world.score = 0;
        world.lives = LIVES.start;
        world.combo = 0;
        world.moth = freshMoth();
        startWave(1);
      }
      return;
    }
    if (world.paused) return;
    updatePlaying(dt, input, audio);
  }

  function togglePause() {
    if (world.state === 'playing') world.paused = !world.paused;
  }

  // Demo states for screenshots: fixed seeds, no input needed.
  function applyShot(shot) {
    if (shot === 'start') {
      world.state = 'title';
      return;
    }
    if (shot === 'play' || shot === 'wave') {
      world.state = 'playing';
      world.score = shot === 'wave' ? 4860 : 1240;
      world.wave = shot === 'wave' ? 4 : 2;
      world.lives = shot === 'wave' ? 2 : 3;
      world.combo = shot === 'wave' ? 9 : 5;
      world.comboTimer = 1.8;
      startWave(world.wave);
      world.score = shot === 'wave' ? 4860 : 1240;
      world.moth.x = 560;
      world.moth.y = 330;
      world.moth.vx = 120;
      world.moth.vy = -40;
      // A lively mid-action tableau: bats closing in, nectar scattered.
      for (let i = 0; i < (shot === 'wave' ? 5 : 3); i++) spawnBat();
      world.bats.forEach((b, i) => {
        b.x = 700 + i * 110;
        b.y = 240 + (i % 2) * 120;
      });
      world.banner = shot === 'wave' ? 'WAVE 4' : '';
      world.bannerTimer = shot === 'wave' ? 1.6 : 0;
      burst(560, 330, '#7df9d4', 8, 120);
      return;
    }
    if (shot === 'end') {
      world.state = 'gameover';
      world.score = 3860;
      world.best = 3860;
      world.wave = 3;
      world.lives = 0;
      startWave(3);
      world.score = 3860;
      world.banner = '';
      world.bannerTimer = 0;
      return;
    }
  }

  return { world, update, togglePause, startWave, applyShot };
}
