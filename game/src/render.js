// Canvas rendering for Glowmoth Garden.
// One clear job: draw the garden, the moth, nectar, bats, particles and HUD.
// The HUD is always on one screen: score top centre, lives top left,
// wave top right, and the game-over panel shows the final score.

import { ARENA, PALETTE } from './config.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawSky(w) {
    const g = ctx.createLinearGradient(0, 0, 0, ARENA.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    // Moon with a soft halo.
    const mg = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 120);
    mg.addColorStop(0, 'rgba(255,244,200,0.9)');
    mg.addColorStop(0.25, 'rgba(255,244,200,0.28)');
    mg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(940, 0, 280, 260);
    ctx.fillStyle = '#fff4c8';
    ctx.beginPath();
    ctx.arc(1080, 110, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220,200,140,0.5)';
    ctx.beginPath();
    ctx.arc(1066, 100, 9, 0, Math.PI * 2);
    ctx.arc(1094, 122, 6, 0, Math.PI * 2);
    ctx.fill();
    // Twinkling stars.
    for (const s of w.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(w.time * 1.4 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawGround(w) {
    // Rolling hill silhouette.
    ctx.fillStyle = PALETTE.ground;
    ctx.beginPath();
    ctx.moveTo(0, ARENA.floorY);
    ctx.bezierCurveTo(320, ARENA.floorY - 46, 640, ARENA.floorY + 18, 960, ARENA.floorY - 30);
    ctx.bezierCurveTo(1120, ARENA.floorY - 52, 1220, ARENA.floorY - 10, 1280, ARENA.floorY - 18);
    ctx.lineTo(1280, ARENA.height);
    ctx.lineTo(0, ARENA.height);
    ctx.closePath();
    ctx.fill();
    // Glow strip along the hilltop.
    ctx.strokeStyle = 'rgba(125,249,212,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ARENA.floorY);
    ctx.bezierCurveTo(320, ARENA.floorY - 46, 640, ARENA.floorY + 18, 960, ARENA.floorY - 30);
    ctx.bezierCurveTo(1120, ARENA.floorY - 52, 1220, ARENA.floorY - 10, 1280, ARENA.floorY - 18);
    ctx.stroke();
    // Flowers with swaying stems.
    for (const f of w.flowers) {
      const sway = Math.sin(w.time * 1.2 + f.sway) * 4;
      ctx.strokeStyle = '#2f7a4d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.quadraticCurveTo(f.x + sway, f.y - f.size, f.x + sway * 1.4, f.y - f.size * 1.9);
      ctx.stroke();
      const cx = f.x + sway * 1.4;
      const cy = f.y - f.size * 1.9;
      ctx.fillStyle = f.hue > 0.66 ? PALETTE.flowerPetal : f.hue > 0.33 ? '#c9a7ff' : '#8fd0ff';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + f.sway;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * f.size * 0.55, cy + Math.sin(a) * f.size * 0.55, f.size * 0.42, f.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.flowerCore;
      ctx.beginPath();
      ctx.arc(cx, cy, f.size * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    // Drifting fireflies.
    for (const f of w.fireflies) {
      const a = 0.25 + 0.75 * Math.abs(Math.sin(f.phase * 2));
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#b8ff9e';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawNectar(w) {
    for (const n of w.nectars) {
      const y = n.y + Math.sin(n.bob) * 5;
      const col = n.golden ? PALETTE.goldenNectar : PALETTE.nectar;
      const glow = ctx.createRadialGradient(n.x, y, 1, n.x, y, n.r * 2.6);
      glow.addColorStop(0, n.golden ? 'rgba(255,201,61,0.55)' : 'rgba(125,249,212,0.5)');
      glow.addColorStop(1, 'rgba(125,249,212,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(n.x, y, n.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(n.x, y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.nectarCore;
      ctx.beginPath();
      ctx.arc(n.x - n.r * 0.25, y - n.r * 0.25, n.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      if (n.golden) {
        ctx.strokeStyle = '#fff3b0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, y, n.r + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawBat(w, b) {
    const flap = Math.sin(b.flap) * 0.55;
    ctx.save();
    ctx.translate(b.x, b.y);
    const facing = b.vx >= 0 ? 1 : -1;
    ctx.scale(facing, 1);
    // Wings.
    ctx.fillStyle = PALETTE.batWing;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.5 + flap * 0.7));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 26, -22, side * 44, -6);
      ctx.quadraticCurveTo(side * 28, 4, side * 12, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.bat;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r, b.r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.lineTo(-14, -24);
    ctx.lineTo(-4, -15);
    ctx.moveTo(10, -12);
    ctx.lineTo(14, -24);
    ctx.lineTo(4, -15);
    ctx.fill();
    // Glowing eyes — the nearest threat stays readable.
    ctx.fillStyle = PALETTE.batEye;
    ctx.beginPath();
    ctx.arc(7, -3, 3.4, 0, Math.PI * 2);
    ctx.arc(15, -3, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMoth(w) {
    const m = w.moth;
    if (m.invulnerable > 0 && Math.floor(w.time * 14) % 2 === 0 && w.state === 'playing') {
      ctx.globalAlpha = 0.35; // Blink while invulnerable: the reason is visible.
    }
    // Glow trail.
    for (let i = 0; i < m.trail.length; i++) {
      const t = m.trail[i];
      const a = (i / m.trail.length) * 0.35;
      ctx.globalAlpha = a;
      ctx.fillStyle = PALETTE.mothGlow;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 10 * (i / m.trail.length) + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(m.x, m.y, 4, m.x, m.y, 64);
    glow.addColorStop(0, 'rgba(255,243,176,0.5)');
    glow.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle + Math.PI / 2);
    const flap = Math.sin(m.flap) * 0.9;
    // Wings: two big upper wings, two smaller lower ones.
    ctx.fillStyle = PALETTE.mothWing;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * (0.35 + flap * 0.55));
      ctx.beginPath();
      ctx.ellipse(side * 16, -12, 17, 24, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(side * 16, -18, 7, 10, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.mothWing;
      ctx.restore();
      ctx.save();
      ctx.rotate(side * (0.9 - flap * 0.4));
      ctx.beginPath();
      ctx.ellipse(side * 12, 12, 11, 15, side * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.mothBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d2f';
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Antennae.
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -16);
    ctx.quadraticCurveTo(-10, -28, -14, -30);
    ctx.moveTo(3, -16);
    ctx.quadraticCurveTo(10, -28, 14, -30);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawParticles(w) {
    for (const p of w.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFloats(w) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    for (const f of w.floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawHud(w) {
    ctx.textBaseline = 'alphabetic';
    // Score, top centre — big and unmissable.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`SCORE  ${String(w.score).padStart(6, '0')}`, ARENA.width / 2, 40);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText(`BEST  ${String(Math.max(w.best, w.score)).padStart(6, '0')}`, ARENA.width / 2, 62);
    // Lives, top left, as glowing hearts. Empty slots stay as faint outlines
    // so the player always sees the full 5-heart scale.
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText('LIVES', 24, 32);
    for (let i = 0; i < 5; i++) {
      const x = 30 + i * 30;
      const y = 52;
      ctx.fillStyle = i < w.lives ? '#ff5d73' : 'rgba(255,93,115,0.22)';
      ctx.beginPath();
      ctx.moveTo(x, y + 5);
      ctx.bezierCurveTo(x - 9, y - 4, x - 4, y - 11, x, y - 4);
      ctx.bezierCurveTo(x + 4, y - 11, x + 9, y - 4, x, y + 5);
      ctx.fill();
    }
    // Wave, top right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`WAVE ${w.wave}`, ARENA.width - 24, 38);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText(`NECTAR ${w.nectarTarget - w.nectarLeft}/${w.nectarTarget}`, ARENA.width - 24, 60);
    // Combo meter under the score.
    if (w.combo >= 2 && w.state === 'playing') {
      const mult = 1 + Math.floor(w.combo / 5);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.combo;
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillText(`COMBO x${w.combo}  ·  ${mult}x POINTS`, ARENA.width / 2, 92);
      ctx.fillStyle = 'rgba(255,179,71,0.35)';
      ctx.fillRect(ARENA.width / 2 - 60, 100, 120, 5);
      ctx.fillStyle = PALETTE.combo;
      ctx.fillRect(ARENA.width / 2 - 60, 100, 120 * Math.max(0, w.comboTimer / 2.2), 5);
    }
    // Dash cooldown pip, bottom left.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('DASH', 24, ARENA.height - 18);
    ctx.fillStyle = 'rgba(255,243,176,0.25)';
    ctx.fillRect(70, ARENA.height - 28, 90, 8);
    const ready = 1 - Math.max(0, w.moth.dashCooldown) / 0.9;
    ctx.fillStyle = ready >= 1 ? '#fff3b0' : '#c9a227';
    ctx.fillRect(70, ARENA.height - 28, 90 * ready, 8);
  }

  function panel(x, y, wdt, hgt) {
    ctx.fillStyle = 'rgba(10,14,44,0.82)';
    ctx.strokeStyle = 'rgba(125,249,212,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, wdt, hgt, 18);
    ctx.fill();
    ctx.stroke();
  }

  function drawTitle(w) {
    ctx.fillStyle = 'rgba(8,10,36,0.45)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.mothGlow;
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('GLOWMOTH', ARENA.width / 2, 210);
    ctx.fillStyle = PALETTE.nectar;
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('GARDEN', ARENA.width / 2, 296);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Guide the last glowmoth through the night garden.', ARENA.width / 2, 350);
    ctx.fillText('Gather every nectar orb. Dodge the thorn-bats. Chain combos for big points.', ARENA.width / 2, 382);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('MOUSE or WASD / ARROWS to fly  ·  SPACE or CLICK to dash  ·  P pause  ·  R restart', ARENA.width / 2, 440);
    const pulse = 0.6 + 0.4 * Math.sin(w.time * 3);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('— PRESS ANY KEY OR CLICK TO PLAY —', ARENA.width / 2, 500);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('An original arcade game · no network · best score is kept in this session', ARENA.width / 2, 560);
  }

  function drawBanner(w) {
    if (w.bannerTimer <= 0 || !w.banner) return;
    const a = Math.min(1, w.bannerTimer);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(w.banner, ARENA.width / 2, 180);
    ctx.globalAlpha = 1;
  }

  function drawGameOver(w) {
    ctx.fillStyle = 'rgba(8,10,36,0.55)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    panel(ARENA.width / 2 - 300, 150, 600, 380);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 56px Georgia, serif';
    ctx.fillText('GAME OVER', ARENA.width / 2, 235);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('The garden goes dark… but the moth will fly again.', ARENA.width / 2, 275);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE', ARENA.width / 2, 335);
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(String(w.score), ARENA.width / 2, 405);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`WAVE REACHED  ${w.wave}      BEST  ${Math.max(w.best, w.score)}`, ARENA.width / 2, 450);
    const pulse = 0.6 + 0.4 * Math.sin(w.time * 3);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.nectar;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', ARENA.width / 2, 500);
    ctx.globalAlpha = 1;
  }

  function drawPaused(w) {
    ctx.fillStyle = 'rgba(8,10,36,0.6)';
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('PAUSED', ARENA.width / 2, 350);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Press P to keep flying', ARENA.width / 2, 395);
  }

  function render(w) {
    ctx.save();
    if (w.shake > 0) {
      const s = w.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    drawSky(w);
    drawGround(w);
    drawNectar(w);
    for (const b of w.bats) drawBat(w, b);
    if (w.state !== 'gameover') drawMoth(w);
    drawParticles(w);
    drawFloats(w);
    drawHud(w);
    drawBanner(w);
    if (w.state === 'title') drawTitle(w);
    if (w.state === 'gameover') drawGameOver(w);
    if (w.paused && w.state === 'playing') drawPaused(w);
    if (w.flash > 0) {
      ctx.fillStyle = `rgba(255,93,115,${w.flash * 0.5})`;
      ctx.fillRect(0, 0, ARENA.width, ARENA.height);
    }
    ctx.restore();
  }

  return { render };
}
