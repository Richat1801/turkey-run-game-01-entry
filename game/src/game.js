// Gobble Dash — the game itself. Owns the state machine (title, playing,
// paused, caught, escaped), the fixed-step loop, collisions, scoring and
// difficulty. Rendering lives in render.js, the world in world.js.

import { VIEW, PLAYER, RUN, FARMER, SCORING, STAGES } from './config.js';
import { Turkey, Farmer, Obstacle, Pickup, Spawner } from './entities.js';
import { World, stageFor } from './world.js';
import {
  drawTurkey, drawFarmer, drawObstacle, drawPickup, drawHUD,
  drawTitle, drawEnd, drawPaused, drawCaughtFlash, drawParticles,
} from './render.js';
import { SoundBank } from './audio.js';

export const GameState = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
};

function loadBest() {
  try {
    return Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    window.localStorage.setItem('gobble-dash-best', String(v));
  } catch {
    // Hosted pages may block storage; the game plays on regardless.
  }
}

export class Game {
  constructor(canvas, input) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.world = new World();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.spawner = new Spawner();
    this.state = GameState.TITLE;
    this.score = 0;
    this.distance = 0;
    this.corn = 0;
    this.hearts = PLAYER.maxHearts;
    this.shield = false;
    this.speed = RUN.baseSpeed;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.best = loadBest();
    this.isNewBest = false;
    this.flash = 0;
    this.shake = 0;
    this.time = 0;
    this.stumbleTimer = 0;
    this.hideCooldown = 0;
    this.muted = false;
    this.last = performance.now();
    this.accum = 0;
  }

  stage() {
    return stageFor(this.distance);
  }

  reset() {
    this.turkey.reset();
    this.farmer.reset();
    this.spawner.reset();
    this.score = 0;
    this.distance = 0;
    this.corn = 0;
    this.hearts = PLAYER.maxHearts;
    this.shield = false;
    this.speed = RUN.baseSpeed;
    this.obstacles = [];
    this.pickups = [];
    this.particles = [];
    this.isNewBest = false;
    this.flash = 0;
    this.shake = 0;
    this.stumbleTimer = 0;
    this.state = GameState.PLAYING;
  }

  start() {
    SoundBank.unlock();
    SoundBank.gobble();
    this.reset();
  }

  burst(x, y, color, n = 14, power = 220) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = power * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        size: 2 + Math.random() * 4,
        color,
        life: 0.7,
        maxLife: 0.7,
      });
    }
  }

  hurt(source) {
    if (this.shield) {
      this.shield = false;
      this.turkey.invulnerable = 1.2;
      SoundBank.stumble();
      this.burst(this.turkey.x + 32, this.turkey.y + 20, '#ffd94d', 18);
      return;
    }
    this.hearts -= 1;
    this.turkey.invulnerable = 1.4;
    this.stumbleTimer = RUN.stumbleTime;
    this.flash = 0.45;
    this.shake = 14;
    SoundBank.hit();
    this.burst(this.turkey.x + 32, this.turkey.y + 30, '#e8a13c', 20);
    if (this.hearts <= 0) this.endRun('caught');
  }

  endRun(kind) {
    this.state = kind === 'escaped' ? GameState.ESCAPED : GameState.CAUGHT;
    if (this.score > this.best) {
      this.best = this.score;
      this.isNewBest = true;
      saveBest(this.best);
    }
    if (kind === 'escaped') SoundBank.escape();
    else SoundBank.caught();
  }

  update(dt) {
    this.time += dt;
    this.world.update(dt);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.6);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
    if (this.hideCooldown > 0) this.hideCooldown -= dt;

    // Particles always animate.
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (this.input.mutePressed()) {
      this.muted = SoundBank.toggleMute();
    }

    if (this.state === GameState.TITLE) {
      this.turkey.runCycle += dt * 6;
      if (this.input.jumpPressed() || this.input.restartPressed()) this.start();
      return;
    }
    if (this.state === GameState.PAUSED) {
      if (this.input.pausePressed() || this.input.jumpPressed()) this.state = GameState.PLAYING;
      return;
    }
    if (this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) {
      if (this.input.restartPressed()) this.start();
      return;
    }

    // ---- playing ----
    if (this.input.pausePressed()) {
      this.state = GameState.PAUSED;
      return;
    }
    const stage = this.stage();
    const targetSpeed = Math.min(RUN.maxSpeed, stage.speed + this.distance * 0.12);
    if (this.stumbleTimer > 0) this.stumbleTimer -= dt;
    const slowed = this.stumbleTimer > 0;
    this.speed += (targetSpeed * (slowed ? RUN.stumbleSlow : 1) - this.speed) * Math.min(1, dt * 1.4);

    if (this.input.jumpPressed()) {
      if (this.turkey.jump()) SoundBank.jump();
    }
    if (this.input.slideHeld()) {
      if (!this.turkey.sliding && this.turkey.onGround) SoundBank.slide();
      this.turkey.slide();
    }
    if (this.input.hidePressed() && this.hideCooldown <= 0) {
      // Hiding only works beside a haystack.
      const nearHay = this.obstacles.some(
        (o) => o.kind === 'hay' && Math.abs(o.x - this.turkey.x) < 120,
      );
      if (nearHay && this.turkey.hide()) {
        this.hideCooldown = 2.5;
        this.score += SCORING.hideBonus;
        SoundBank.hide();
      }
    }

    this.turkey.update(dt);
    this.distance += (this.speed * dt) / RUN.pixelsPerMetre;
    this.score += SCORING.metre * (this.speed * dt) / RUN.pixelsPerMetre;

    // The farmer.
    const result = this.farmer.update(dt, this.speed, this.turkey.hidden, slowed);
    if (result === 'lunge') SoundBank.shout();
    if (result === 'caught') {
      this.endRun('caught');
      return;
    }

    // Spawner + actors.
    this.spawner.update(dt, this.speed, this.distance, this.obstacles, this.pickups);
    for (const o of this.obstacles) o.update(dt, this.speed);
    for (const p of this.pickups) p.update(dt, this.speed);
    this.obstacles = this.obstacles.filter((o) => o.right > -80);
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > -60);

    // Mud slows the turkey while he wades through it.
    const inMud = this.obstacles.some(
      (o) => o.kind === 'mud' && this.turkey.x + 40 > o.x && this.turkey.x + 20 < o.right,
    );
    if (inMud && this.turkey.onGround) this.speed = Math.max(200, this.speed - 260 * dt);

    // Collisions.
    for (const o of this.obstacles) {
      if (!o.passed && o.right < this.turkey.x) {
        o.passed = true;
        if (!o.nearMiss && o.kind !== 'mud') {
          const gap = Math.abs(this.turkey.y + this.turkey.heightNow - o.y);
          if (gap < 26 && this.turkey.onGround === false) {
            o.nearMiss = true;
            this.score += SCORING.nearMiss;
          }
        }
      }
      if (o.hits(this.turkey)) this.hurt(o.kind);
      if (this.state !== GameState.PLAYING) return;
    }
    for (const p of this.pickups) {
      if (p.hits(this.turkey)) {
        p.taken = true;
        if (p.kind === 'corn') {
          this.corn += 1;
          this.score += SCORING.corn;
          SoundBank.pickup();
          this.burst(p.x + 16, p.y + 16, '#ffd94d', 8, 120);
        } else if (p.kind === 'pie') {
          this.score += SCORING.pie;
          SoundBank.pickup();
          this.burst(p.x + 16, p.y + 16, '#e8b04b', 10, 140);
        } else {
          this.shield = true;
          this.score += SCORING.feather;
          SoundBank.feather();
          this.burst(p.x + 16, p.y + 16, '#ffd94d', 12, 160);
        }
      }
    }

    // Escaped!
    if (this.distance >= RUN.distanceToEscape) {
      this.endRun('escaped');
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    this.world.draw(ctx, this.distance, this.speed);

    // Pickups behind actors, hazards in front of the ground line.
    for (const p of this.pickups) drawPickup(ctx, p);
    for (const o of this.obstacles) drawObstacle(ctx, o, this.time);

    // The farmer runs behind the turkey.
    const farmerX = this.turkey.x - this.farmer.gap;
    drawFarmer(ctx, farmerX, VIEW.groundY, this.farmer.runCycle, this.farmer.searching > 0, this.farmer.lungeTimer > 0);

    if (!this.turkey.hidden) {
      drawTurkey(
        ctx, this.turkey.x, this.turkey.y, this.turkey.width, this.turkey.height,
        this.turkey.runCycle, this.turkey.sliding, false, this.turkey.invulnerable, this.time,
      );
    } else {
      // Hidden: only the haystack and a few feathers show.
      const hay = this.obstacles.find((o) => o.kind === 'hay' && Math.abs(o.x - this.turkey.x) < 120);
      if (hay) {
        drawTurkey(ctx, hay.x + 16, VIEW.groundY - 46, 64, 46, 0, true, true, 0, this.time);
      }
    }

    drawParticles(ctx, this.particles);

    if (this.state === GameState.TITLE) {
      drawTitle(ctx, this.best);
    } else if (this.state === GameState.PAUSED) {
      drawHUD(ctx, this.hudState());
      drawPaused(ctx);
    } else if (this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) {
      drawHUD(ctx, this.hudState());
      drawEnd(ctx, this.state === GameState.ESCAPED ? 'escaped' : 'caught', Math.floor(this.score), this.distance, this.corn, this.best, this.isNewBest);
    } else {
      drawHUD(ctx, this.hudState());
    }
    if (this.flash > 0) drawCaughtFlash(ctx, this.flash);
    ctx.restore();
  }

  hudState() {
    return {
      score: Math.floor(this.score),
      distance: this.distance,
      hearts: Math.max(0, this.hearts),
      maxHearts: PLAYER.maxHearts,
      corn: this.corn,
      stage: this.stage(),
      speed: this.speed,
      shield: this.shield,
    };
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.accum += dt;
    // Fixed 1/60 steps keep physics identical at any refresh rate.
    while (this.accum >= 1 / 60) {
      this.update(1 / 60);
      this.accum -= 1 / 60;
    }
    this.draw();
    this.input.endFrame();
  }

  run() {
    const loop = (now) => {
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}
