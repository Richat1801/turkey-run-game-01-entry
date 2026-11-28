// Gobble Dash — boot. Wires the canvas, the input and the game together.
// In normal play the loop runs forever; with ?shot=<name> in the URL the
// game is staged into that exact moment and drawn frozen, so the entry's
// screenshots are deterministic renders of the game's own code.

import { VIEW } from './config.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = new Input(canvas);
const game = new Game(canvas, input);
window.__gobble = game; // debug handle: lets a test read score / state

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot && stageShot(game, shot)) {
  // Frozen frame: draw the staged moment, never advance it.
  game.draw();
  const hold = () => {
    game.draw();
    requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
} else {
  game.run();
}
