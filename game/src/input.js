// Gobble Dash — input. Keyboard, mouse and touch all feed one small state
// object. "Pressed" edges fire once per press; "held" stays true while the
// key or pointer is down. The game polls this, never the DOM directly.

const KEYS = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  slide: ['ArrowDown', 'KeyS'],
  hide: ['KeyH'],
  restart: ['Enter'],
  pause: ['KeyP'],
  mute: ['KeyM'],
};

export class Input {
  constructor(canvas) {
    this.pressed = new Set();
    this.held = new Set();
    this.pointerDown = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.anyKey = false;

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.anyKey = true;
      this.held.add(e.code);
      this.pressed.add(e.code);
      if (KEYS.jump.includes(e.code) || KEYS.slide.includes(e.code)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());

    canvas.addEventListener('pointerdown', (e) => {
      this.anyKey = true;
      this.pointerDown = true;
      const rect = canvas.getBoundingClientRect();
      this.pointerX = (e.clientX - rect.left) * (canvas.width / rect.width);
      this.pointerY = (e.clientY - rect.top) * (canvas.height / rect.height);
      this.pressed.add('Pointer');
    });
    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });
  }

  // Call once per frame after the game has read the edges.
  endFrame() {
    this.pressed.clear();
  }

  jumpPressed() {
    return KEYS.jump.some((k) => this.pressed.has(k)) || this.pressed.has('Pointer');
  }

  slideHeld() {
    return KEYS.slide.some((k) => this.held.has(k));
  }

  hidePressed() {
    return this.pressed.has('KeyH');
  }

  restartPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Pointer');
  }

  pausePressed() {
    return this.pressed.has('KeyP');
  }

  mutePressed() {
    return this.pressed.has('KeyM');
  }
}
