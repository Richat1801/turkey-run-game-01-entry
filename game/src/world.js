// Gobble Dash — the world the turkey runs through. Draws the sky, sun,
// clouds, far hills, near scenery and ground for the current stage, plus a
// deterministic decoration strip (barn, fences, pumpkins, oven glow) that
// scrolls with the run. No images: every shape is drawn from the palette.

import { VIEW, STAGES } from './config.js';

function stageFor(distance) {
  for (const s of STAGES) if (distance < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// Cheap deterministic pseudo-random from an integer seed.
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawSun(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 130, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, s, alpha) {
  ctx.fillStyle = `rgba(255, 248, 235, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 34 * s, y + 6 * s, 34 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 36 * s, y + 8 * s, 30 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, groundY) {
  ctx.fillStyle = '#a83226';
  ctx.fillRect(x, groundY - 150, 170, 150);
  ctx.fillStyle = '#7d241a';
  ctx.beginPath();
  ctx.moveTo(x - 12, groundY - 148);
  ctx.lineTo(x + 85, groundY - 210);
  ctx.lineTo(x + 182, groundY - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e2c7';
  ctx.fillRect(x + 62, groundY - 96, 46, 96);
  ctx.strokeStyle = '#7d241a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 62, groundY - 96);
  ctx.lineTo(x + 108, groundY);
  ctx.moveTo(x + 108, groundY - 96);
  ctx.lineTo(x + 62, groundY);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x + 20, groundY - 128, 26, 26);
  ctx.fillRect(x + 124, groundY - 128, 26, 26);
}

function drawPumpkin(ctx, x, y, r) {
  ctx.fillStyle = '#e07b24';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.45, y, r * 0.5, r * 0.8, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.45, y, r * 0.5, r * 0.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#4d7a2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.8);
  ctx.quadraticCurveTo(x + 6, y - r * 1.15, x + 14, y - r * 1.05);
  ctx.stroke();
}

function drawFence(ctx, x, groundY) {
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, groundY - 14);
  ctx.lineTo(x, groundY - 66);
  ctx.moveTo(x + 64, groundY - 14);
  ctx.lineTo(x + 64, groundY - 66);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 8, groundY - 56);
  ctx.lineTo(x + 72, groundY - 56);
  ctx.moveTo(x - 8, groundY - 32);
  ctx.lineTo(x + 72, groundY - 32);
  ctx.stroke();
}

function drawOvenGlow(ctx, x, groundY, t) {
  const flicker = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13) * 0.08;
  const g = ctx.createRadialGradient(x + 60, groundY - 60, 10, x + 60, groundY - 60, 130);
  g.addColorStop(0, `rgba(255, 150, 40, ${0.5 * flicker})`);
  g.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 80, groundY - 200, 280, 200);
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(x, groundY - 130, 120, 130);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(x + 18, groundY - 104, 84, 62);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x + 26, groundY - 96, 68, 10);
  ctx.fillStyle = '#1d1d1d';
  ctx.fillRect(x + 18, groundY - 34, 84, 8);
}

export class World {
  constructor() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  draw(ctx, distance, speed) {
    const stage = stageFor(distance);
    const px = distance * 14; // world scroll in pixels
    const { width, height, groundY } = VIEW;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, groundY);

    drawSun(ctx, width - 180, 96, 44, '#ffe9a8');
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 317 + 90 - px * 0.08) % (width + 260)) - 130;
      drawCloud(ctx, cx, 70 + hash(i) * 90, 0.8 + hash(i + 9) * 0.6, 0.9);
    }

    // Far hills.
    ctx.fillStyle = stage.id === 'kitchen' ? '#5a2c1c' : '#9c7a3f';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width; x += 40) {
      const y = groundY - 46 - Math.sin((x + px * 0.25) * 0.004) * 34 - hash(Math.floor((x + px * 0.25) / 160)) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, groundY);
    ctx.closePath();
    ctx.fill();

    // Near scenery strip, one item every ~420 px of world.
    const first = Math.floor(px / 420) - 1;
    for (let i = first; i < first + 6; i++) {
      const sx = i * 420 - px + 200;
      if (sx < -260 || sx > width + 260) continue;
      const kind = Math.floor(hash(i * 3 + 1) * 4);
      if (stage.id === 'farmyard') {
        if (kind === 0) drawBarn(ctx, sx, groundY);
        else if (kind === 1) drawFence(ctx, sx, groundY);
        else if (kind === 2) drawPumpkin(ctx, sx + 40, groundY - 16, 26);
      } else if (stage.id === 'pumpkin-field') {
        if (kind === 0 || kind === 2) drawPumpkin(ctx, sx + 30, groundY - 18, 24 + hash(i) * 14);
        else if (kind === 1) drawFence(ctx, sx, groundY);
        else {
          // Scarecrow.
          ctx.strokeStyle = '#6b4423';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(sx + 30, groundY);
          ctx.lineTo(sx + 30, groundY - 110);
          ctx.moveTo(sx - 6, groundY - 84);
          ctx.lineTo(sx + 66, groundY - 84);
          ctx.stroke();
          ctx.fillStyle = '#e8d44d';
          ctx.beginPath();
          ctx.moveTo(sx + 6, groundY - 128);
          ctx.lineTo(sx + 54, groundY - 128);
          ctx.lineTo(sx + 30, groundY - 104);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#f0c297';
          ctx.beginPath();
          ctx.arc(sx + 30, groundY - 116, 13, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        if (kind === 0 || kind === 1) drawOvenGlow(ctx, sx, groundY, this.time);
        else drawPumpkin(ctx, sx + 40, groundY - 16, 22);
      }
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, groundY, width, height - groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, groundY, width, 12);
    // Speed lines on the dirt.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 211 - px * 1.6) % (width + 120)) - 60;
      const ly = groundY + 30 + hash(i * 7) * 70;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 26 + speed * 0.05, ly);
      ctx.stroke();
    }
  }
}

export { stageFor };
