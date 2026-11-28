// Gobble Dash — staged scenes for the entry's screenshots. The screenshots
// are real renders of the game's own code: ?shot=title|play|chase|caught
// puts the live game into that exact moment, then freezes the frame counter
// so every capture is identical. Nothing here is shown to a player.

import { VIEW } from './config.js';
import { GameState } from './game.js';
import { Obstacle, Pickup } from './entities.js';

export function stageShot(game, name) {
  const params = new URLSearchParams(window.location.search);
  const shot = name || params.get('shot');
  if (!shot) return false;

  if (shot === 'title') {
    game.state = GameState.TITLE;
    game.turkey.x = 560;
    game.turkey.y = VIEW.groundY - 74;
    game.farmer.gap = 320;
    game.distance = 0;
    return true;
  }

  if (shot === 'play') {
    // Mid-run in the pumpkin field: turkey clearing a fence, corn in the
    // air, the farmer closing in behind.
    game.state = GameState.PLAYING;
    game.distance = 640;
    game.score = 2840;
    game.corn = 12;
    game.speed = 470;
    game.turkey.y = VIEW.groundY - 74 - 120;
    game.turkey.vy = -220;
    game.turkey.onGround = false;
    game.turkey.runCycle = 2.4;
    game.farmer.gap = 190;
    game.farmer.runCycle = 3.1;
    game.obstacles = [
      new Obstacle('fence', 560),
      new Obstacle('pumpkin', 760),
      new Obstacle('knife', 980),
    ];
    game.pickups = [
      new Pickup('corn', 640, VIEW.groundY - 210),
      new Pickup('corn', 700, VIEW.groundY - 210),
      new Pickup('feather', 900, VIEW.groundY - 220),
    ];
    return true;
  }

  if (shot === 'chase') {
    // The kitchen: an oven glowing, a knife falling, the farmer lunging.
    game.state = GameState.PLAYING;
    game.distance = 1180;
    game.score = 6120;
    game.corn = 27;
    game.hearts = 2;
    game.speed = 590;
    game.turkey.runCycle = 1.2;
    game.farmer.gap = 120;
    game.farmer.lungeTimer = 0.3;
    game.farmer.runCycle = 2.2;
    game.obstacles = [
      new Obstacle('oven', 620),
      new Obstacle('knife-fall', 830),
      new Obstacle('rolling-pin', 1010),
    ];
    game.obstacles[1].y = 240;
    game.obstacles[1].vy = 500;
    game.pickups = [new Pickup('pie', 700, VIEW.groundY - 180)];
    return true;
  }

  if (shot === 'caught') {
    game.state = GameState.CAUGHT;
    game.distance = 842;
    game.score = 4310;
    game.corn = 18;
    game.hearts = 0;
    game.best = 4310;
    game.isNewBest = true;
    game.farmer.gap = 48;
    game.turkey.x = 260;
    game.turkey.y = VIEW.groundY - 74;
    game.obstacles = [new Obstacle('fence', 700)];
    return true;
  }

  if (shot === 'escaped') {
    game.state = GameState.ESCAPED;
    game.distance = 1500;
    game.score = 9840;
    game.corn = 41;
    game.hearts = 2;
    game.shield = true;
    game.best = 9840;
    game.isNewBest = true;
    game.farmer.gap = 380;
    game.turkey.x = 560;
    game.turkey.y = VIEW.groundY - 74;
    game.obstacles = [];
    return true;
  }

  return false;
}

// In shot mode the game renders one frozen frame per shot name so the
// capture is deterministic: freeze after N frames of animation.
export function shotFreezeFrames(name) {
  return { title: 40, play: 26, chase: 22, caught: 30, escaped: 40 }[name] ?? 30;
}
