// Gobble Dash — drawing. Every sprite is drawn from the palette with
// canvas paths: the turkey, the farmer, the hazards, the pickups, the HUD
// and the title / end screens. Nothing here loads a file.

import { VIEW, PALETTE, PLAYER } from './config.js';

// ---------- the turkey ----------

function drawTurkey(ctx, x, y, w, h, cycle, sliding, hidden, invulnerable, t) {
  if (invulnerable > 0 && Math.floor(t * 14) % 2 === 0) return; // blink
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  const bob = sliding ? 0 : Math.sin(cycle) * 3;
  const squash = sliding ? 0.55 : 1 + Math.sin(cycle * 2) * 0.03;

  // Tail feathers, fanned.
  ctx.save();
  ctx.translate(-w * 0.32, -h * 0.55 + bob);
  for (let i = 0; i < 5; i++) {
    const ang = (-0.9 + i * 0.45) * squash;
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = PALETTE.turkeyTail[i];
    ctx.beginPath();
    ctx.ellipse(-16, -18, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -h * 0.42 + bob, w * 0.42, h * 0.4 * squash, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-w * 0.08, -h * 0.42 + bob, w * 0.24, h * 0.24, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.ellipse(w * 0.3, -h * 0.86 + bob, w * 0.14, h * 0.2, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.36, -h * 1.02 + bob, w * 0.17, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(w * 0.48, -h * 1.04 + bob);
  ctx.lineTo(w * 0.68, -h * 0.98 + bob);
  ctx.lineTo(w * 0.48, -h * 0.94 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(w * 0.44, -h * 0.9 + bob, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(w * 0.38, -h * 1.06 + bob, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(w * 0.39, -h * 1.07 + bob, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = Math.sin(cycle) * 12;
  ctx.beginPath();
  ctx.moveTo(-6, -h * 0.08);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -h * 0.08);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  if (hidden) {
    // Hay strands poking out while he hides.
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 12, -h * 0.2);
      ctx.lineTo(i * 14, -h * 0.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- the farmer ----------

function drawFarmer(ctx, x, groundY, cycle, searching, lunging) {
  ctx.save();
  ctx.translate(x, groundY);
  const lean = lunging ? 0.35 : 0.12;
  const bob = Math.abs(Math.sin(cycle)) * -4;
  ctx.rotate(lean * 0.2);

  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = Math.sin(cycle) * 16;
  ctx.beginPath();
  ctx.moveTo(-4, -52 + bob);
  ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -52 + bob);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: shirt + overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-20, -108 + bob, 44, 58);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-20, -78 + bob, 44, 30);
  // Arms, pumping — reaching forward when lunging.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  const reach = lunging ? 34 : 10;
  ctx.beginPath();
  ctx.moveTo(18, -100 + bob);
  ctx.lineTo(18 + reach, -84 + bob + Math.sin(cycle) * 6);
  ctx.moveTo(-16, -100 + bob);
  ctx.lineTo(-16 - 8, -84 + bob - Math.sin(cycle) * 6);
  ctx.stroke();
  // Head.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(4, -126 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(4, -138 + bob, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -156 + bob, 24, 18);
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-6, -118 + bob, 20, 5);
  // Eyes: angry dots, or looking around while searching.
  ctx.fillStyle = '#1d1d1d';
  const look = searching ? Math.sin(Date.now() / 180) * 3 : 3;
  ctx.beginPath();
  ctx.arc(2 + look, -128 + bob, 2.4, 0, Math.PI * 2);
  ctx.arc(12 + look, -128 + bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (searching) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('?', 34, -150 + bob);
  }
  ctx.restore();
}

// ---------- hazards & pickups ----------

function drawObstacle(ctx, o, t) {
  const { x, y, w, h, kind } = o;
  ctx.save();
  if (kind === 'fence') {
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y);
    ctx.moveTo(x + w, y + h);
    ctx.lineTo(x + w, y);
    ctx.moveTo(x - 6, y + 14);
    ctx.lineTo(x + w + 6, y + 14);
    ctx.moveTo(x - 6, y + 42);
    ctx.lineTo(x + w + 6, y + 42);
    ctx.stroke();
  } else if (kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c1f';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 12 + i * 16, y + 10);
      ctx.quadraticCurveTo(x + 16 + i * 16, y + h / 2, x + 12 + i * 16, y + h - 8);
      ctx.stroke();
    }
  } else if (kind === 'mud') {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + 6, 26, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.68, y + 8, 18, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e07b24';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + h / 2, w * 0.22, h * 0.48, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.7, y + h / 2, w * 0.22, h * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1d1d1d';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h * 0.35);
    ctx.lineTo(x + w * 0.45, y + h * 0.5);
    ctx.lineTo(x + w * 0.32, y + h * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.7, y + h * 0.35);
    ctx.lineTo(x + w * 0.55, y + h * 0.5);
    ctx.lineTo(x + w * 0.68, y + h * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'scarecrow') {
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h);
    ctx.lineTo(x + w / 2, y + 20);
    ctx.moveTo(x + 2, y + 46);
    ctx.lineTo(x + w - 2, y + 46);
    ctx.stroke();
    ctx.fillStyle = '#3b6ea5';
    ctx.fillRect(x + 2, y + 40, w - 4, 34);
    ctx.fillStyle = '#f0c297';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d44d';
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 8);
    ctx.lineTo(x + w + 2, y + 8);
    ctx.lineTo(x + w / 2, y + 20);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'knife' || kind === 'knife-fall') {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(kind === 'knife-fall' ? 0.5 : -0.35);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(9, -h * 0.1);
    ctx.lineTo(9, h * 0.1);
    ctx.lineTo(0, h / 2);
    ctx.lineTo(-9, h * 0.1);
    ctx.lineTo(-9, -h * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(-7, h * 0.1, 14, h * 0.32);
    ctx.restore();
    if (kind === 'knife-fall') {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y - 26);
      ctx.lineTo(x + w / 2, y - 4);
      ctx.stroke();
    }
  } else if (kind === 'oven') {
    const flicker = 0.8 + Math.sin(t * 8) * 0.15;
    ctx.fillStyle = '#262626';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(255, 122, 26, ${flicker})`;
    ctx.fillRect(x + 16, y + 26, w - 32, 56);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(x + 22, y + 32, w - 44, 8);
    ctx.fillStyle = '#1d1d1d';
    ctx.fillRect(x + 16, y + 96, w - 32, 8);
    ctx.fillStyle = '#888';
    ctx.fillRect(x + 8, y + 8, w - 16, 6);
  } else if (kind === 'rolling-pin') {
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(x - 10, y + 6, 12, 14);
    ctx.fillRect(x + w - 2, y + 6, 12, 14);
  }
  ctx.restore();
}

function drawPickup(ctx, p) {
  const x = p.x + 16;
  const y = p.y + 16 + Math.sin(p.bob) * 5;
  ctx.save();
  if (p.kind === 'corn') {
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a41f';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 6, y + i * 8);
      ctx.lineTo(x + 6, y + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#4d7a2e';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 16);
    ctx.lineTo(x + 4, y + 16);
    ctx.lineTo(x, y + 26);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === 'pie') {
    ctx.fillStyle = '#e8b04b';
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 8);
    ctx.lineTo(x + 16, y + 8);
    ctx.lineTo(x + 8, y - 12);
    ctx.lineTo(x - 8, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(x, y - 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather: a shield.
    ctx.fillStyle = PALETTE.featherGold;
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 18, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 16);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- HUD & screens ----------

function drawHeart(ctx, x, y, filled, s = 11) {
  ctx.fillStyle = filled ? PALETTE.heart : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.7);
  ctx.bezierCurveTo(x - s, y, x - s * 0.5, y - s, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y, x, y + s * 0.7);
  ctx.fill();
}

export function drawHUD(ctx, state) {
  const { score, distance, hearts, maxHearts, corn, stage, speed, shield } = state;
  ctx.save();
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 560, 86, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${score}`, 34, 42);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`🌽 ${corn}`, 34, 76);
  for (let i = 0; i < maxHearts; i++) drawHeart(ctx, 150 + i * 30, 76, i < hearts, 10);
  if (shield) {
    ctx.fillStyle = PALETTE.featherGold;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🪶 SHIELD', 250, 76);
  }
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(stage.name.toUpperCase(), 556, 40);
  ctx.font = '20px sans-serif';
  ctx.fillText(`${Math.floor(distance)} m / 1500 m`, 556, 70);
  // Progress bar to the forest.
  ctx.fillStyle = 'rgba(40, 20, 8, 0.62)';
  roundRect(ctx, 16, 110, 560, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  roundRect(ctx, 16, 110, Math.max(14, 560 * Math.min(1, distance / 1500)), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('🌲 FOREST', 586, 117);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30, 16, 6, 0.78)';
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, best) {
  const { width, height } = VIEW;
  ctx.save();
  panel(ctx, width / 2 - 400, 92, 800, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', width / 2, 172);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', width / 2, 216);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', width / 2, 254);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ — slide under', width / 2, 320);
  ctx.fillText('H — hide in a haystack      M — mute', width / 2, 354);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Dodge fences, ovens and carving knives. Grab corn.', width / 2, 402);
  ctx.fillText('Outrun the farmer for 1500 m to reach the forest.', width / 2, 432);
  if (best > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, width / 2, 478);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  const pulse = 0.65 + Math.sin(Date.now() / 300) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillText('▶  PRESS SPACE TO RUN', width / 2, 528);
  ctx.restore();
}

export function drawEnd(ctx, kind, score, distance, corn, best, isNewBest) {
  const { width } = VIEW;
  ctx.save();
  panel(ctx, width / 2 - 380, 120, 760, 430);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#7fd67f';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText('ESCAPED! 🌲', width / 2, 200);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px sans-serif';
    ctx.fillText('The turkey made it to the forest. Thanksgiving', width / 2, 248);
    ctx.fillText('will have to do without him this year.', width / 2, 280);
  } else {
    ctx.fillStyle = '#ff7a5c';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText('CAUGHT! 🍗', width / 2, 200);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer got his bird. Somewhere, an oven', width / 2, 248);
    ctx.fillText('is preheating. Run again and change the ending.', width / 2, 280);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${score}    •    ${Math.floor(distance)} m    •    🌽 ${corn}`, width / 2, 350);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px sans-serif';
  ctx.fillText(`BEST ${best}${isNewBest ? '  — NEW BEST!' : ''}`, width / 2, 396);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  const pulse = 0.65 + Math.sin(Date.now() / 300) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS ENTER TO RUN AGAIN', width / 2, 486);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2 - 10);
  ctx.font = '22px sans-serif';
  ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 36);
  ctx.restore();
}

export function drawCaughtFlash(ctx, alpha) {
  ctx.fillStyle = `rgba(200, 30, 20, ${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export { drawTurkey, drawFarmer, drawObstacle, drawPickup, roundRect };
