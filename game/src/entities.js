// Gobble Dash — the actors. The turkey, the farmer, every hazard and every
// pickup, plus the spawner that lays them out along the run. Drawing lives
// in render.js; this file only owns state and movement.

import { VIEW, PLAYER, FARMER, STAGES } from './config.js';

function rand(a, b) {
  return a + Math.random() * (b - a);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER.x;
    this.y = VIEW.groundY - PLAYER.height;
    this.vy = 0;
    this.width = PLAYER.width;
    this.height = PLAYER.height;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.invulnerable = 0;
    this.runCycle = 0;
    this.face = 1; // 1 = running right, -1 = flinch
  }

  get heightNow() {
    return this.sliding ? PLAYER.slideHeight : PLAYER.height;
  }

  jump() {
    if (!this.onGround || this.sliding) return false;
    this.vy = PLAYER.jumpVelocity;
    this.onGround = false;
    return true;
  }

  slide() {
    if (!this.onGround || this.sliding) return;
    this.sliding = true;
    this.slideTimer = PLAYER.slideTime;
  }

  hide() {
    if (this.hidden || !this.onGround) return false;
    this.hidden = true;
    this.hideTimer = 1.4;
    return true;
  }

  update(dt) {
    this.runCycle += dt * (this.onGround ? 11 : 4);
    if (!this.onGround) {
      this.vy += PLAYER.gravity * dt;
      this.y += this.vy * dt;
      if (this.y >= VIEW.groundY - PLAYER.height) {
        this.y = VIEW.groundY - PLAYER.height;
        this.vy = 0;
        this.onGround = true;
      }
    }
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
    }
    if (this.invulnerable > 0) this.invulnerable -= dt;
  }
}

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER.startGap; // pixels behind the turkey
    this.searching = 0;
    this.lungeTimer = 0;
    this.runCycle = 0;
    this.shouted = false;
  }

  // Returns 'caught' when the farmer reaches the turkey.
  update(dt, turkeySpeed, turkeyHidden, turkeyStumbled) {
    this.runCycle += dt * 10;
    if (this.searching > 0) {
      this.searching -= dt;
      this.gap += turkeySpeed * dt * 0.55; // turkey pulls away while he looks
      return 'chasing';
    }
    let speed = FARMER.baseSpeed + (turkeySpeed - 340) * 0.35;
    if (this.lungeTimer > 0) {
      this.lungeTimer -= dt;
      speed += FARMER.lungeBoost;
    } else if (this.gap < FARMER.lungeRange && !this.shouted) {
      this.lungeTimer = 0.45;
      this.shouted = true;
      return 'lunge';
    }
    if (this.gap > FARMER.lungeRange + 40) this.shouted = false;
    // The farmer closes in when the turkey stumbles, falls back slowly
    // while the turkey runs clean.
    const closing = speed - turkeySpeed;
    this.gap += closing * dt * (turkeyStumbled ? 2.1 : 1);
    if (turkeyHidden) {
      this.searching = FARMER.searchTime;
    }
    if (this.gap <= FARMER.catchGap) return 'caught';
    if (this.gap > 420) this.gap = 420; // he never falls hopelessly behind
    return 'chasing';
  }
}

// One hazard on the track. kind decides its shape and how to beat it:
// jump it, slide under it, or dodge its falling knives.
export class Obstacle {
  constructor(kind, x) {
    this.kind = kind;
    this.x = x;
    this.passed = false;
    this.nearMiss = false;
    switch (kind) {
      case 'fence':
        this.w = 26; this.h = 78; this.y = VIEW.groundY - this.h; break;
      case 'hay':
        this.w = 96; this.h = 64; this.y = VIEW.groundY - this.h; break;
      case 'mud':
        this.w = 150; this.h = 14; this.y = VIEW.groundY - this.h; break;
      case 'pumpkin':
        this.w = 74; this.h = 56; this.y = VIEW.groundY - this.h; break;
      case 'scarecrow':
        this.w = 40; this.h = 128; this.y = VIEW.groundY - this.h; break;
      case 'knife':
        this.w = 22; this.h = 92; this.y = VIEW.groundY - this.h; break;
      case 'oven':
        this.w = 120; this.h = 130; this.y = VIEW.groundY - this.h; break;
      case 'rolling-pin':
        this.w = 90; this.h = 26; this.y = VIEW.groundY - 26; this.rolling = true; break;
      case 'knife-fall':
        this.w = 22; this.h = 84; this.y = -this.h; this.falling = true; this.vy = 0; break;
      default:
        this.w = 40; this.h = 60; this.y = VIEW.groundY - this.h;
    }
  }

  update(dt, speed) {
    this.x -= speed * dt;
    if (this.falling) {
      this.vy += 2400 * dt;
      this.y += this.vy * dt;
      if (this.y > VIEW.groundY - this.h) this.y = VIEW.groundY - this.h;
    }
    if (this.rolling) this.x -= 60 * dt;
  }

  get right() {
    return this.x + this.w;
  }

  // Does the turkey's box overlap this hazard? Sliding under a tall
  // scarecrow or jumping a low mud patch never counts as a hit.
  hits(turkey) {
    if (turkey.hidden || turkey.invulnerable > 0) return false;
    const ty = turkey.y;
    const th = turkey.heightNow;
    const overlapX = turkey.x + 14 < this.right && turkey.x + turkey.width - 14 > this.x;
    if (!overlapX) return false;
    if (this.kind === 'mud') return false; // mud only slows, never hurts
    if (this.kind === 'knife-fall' && this.y < 0) return false;
    const overlapY = ty + th > this.y + 6 && ty < this.y + this.h;
    return overlapY;
  }
}

export class Pickup {
  constructor(kind, x, y) {
    this.kind = kind; // 'corn' | 'pie' | 'feather'
    this.x = x;
    this.y = y;
    this.taken = false;
    this.bob = Math.random() * Math.PI * 2;
  }

  update(dt, speed) {
    this.x -= speed * dt;
    this.bob += dt * 4;
  }

  hits(turkey) {
    if (this.taken || turkey.hidden) return false;
    const cx = this.x + 16;
    const cy = this.y + 16 + Math.sin(this.bob) * 5;
    return (
      cx > turkey.x && cx < turkey.x + turkey.width &&
      cy > turkey.y - 6 && cy < turkey.y + turkey.heightNow + 6
    );
  }
}

// Lays hazards and pickups ahead of the turkey as the run scrolls.
export class Spawner {
  constructor() {
    this.nextX = 900;
    this.sinceKnife = 0;
  }

  reset() {
    this.nextX = 900;
    this.sinceKnife = 0;
  }

  stageFor(distance) {
    for (const s of STAGES) if (distance < s.to) return s;
    return STAGES[STAGES.length - 1];
  }

  update(dt, speed, distance, obstacles, pickups) {
    this.nextX -= speed * dt;
    this.sinceKnife += dt;
    if (this.nextX > 0) return;
    const stage = this.stageFor(distance);
    const [lo, hi] = stage.spawnGap;
    this.nextX = rand(lo, hi);

    const kind = pick(stage.hazards);
    const x = VIEW.width + 60;
    obstacles.push(new Obstacle(kind, x));
    // A falling knife sometimes trails an oven in the kitchen.
    if (kind === 'oven' && Math.random() < 0.55) {
      obstacles.push(new Obstacle('knife-fall', x + rand(140, 260)));
    }
    // Pickups ride just above the ground, sometimes in an arc over a hazard.
    const roll = Math.random();
    if (roll < 0.5) {
      const arc = kind === 'fence' || kind === 'hay' || kind === 'pumpkin';
      const py = arc ? VIEW.groundY - 190 : VIEW.groundY - 96;
      pickups.push(new Pickup('corn', x + 30, py));
      if (Math.random() < 0.5) pickups.push(new Pickup('corn', x + 90, py));
    } else if (roll < 0.62) {
      pickups.push(new Pickup('pie', x + 60, VIEW.groundY - 150));
    } else if (roll < 0.72) {
      pickups.push(new Pickup('feather', x + 60, VIEW.groundY - 200));
    }
  }
}
