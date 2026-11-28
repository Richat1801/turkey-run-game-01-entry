// Gobble Dash — tuning constants and stage definitions.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the loop, the spawner or the renderer.

export const VIEW = { width: 1280, height: 720, groundY: 600 };

export const PLAYER = {
  x: 260,
  width: 64,
  height: 74,
  jumpVelocity: -880,
  gravity: 2600,
  slideHeight: 40,
  slideTime: 0.55,
  maxHearts: 3,
};

export const RUN = {
  baseSpeed: 340, // pixels per second at the start line
  maxSpeed: 640, // pixels per second in the kitchen
  distanceToEscape: 1500, // metres of farm to cross before the forest
  pixelsPerMetre: 14,
  stumbleSlow: 0.55, // speed multiplier right after a hit
  stumbleTime: 0.9,
};

// The farmer starts this far behind the turkey (pixels). He gains on every
// stumble and loses ground while the turkey hides in a haystack.
export const FARMER = {
  startGap: 210,
  catchGap: 46,
  lungeRange: 170,
  lungeBoost: 190,
  searchTime: 1.6,
  baseSpeed: 322,
};

export const SCORING = {
  corn: 50,
  pie: 100,
  feather: 25,
  metre: 2, // points per metre run
  nearMiss: 30, // clearing an obstacle by a whisker
  hideBonus: 40,
};

// Stages the turkey crosses, in order. Each stage recolours the world,
// swaps its scenery and raises the speed and the spawn pressure.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    from: 0,
    to: 500,
    sky: ['#ffd9a0', '#ffb36b'],
    ground: '#8a5a2b',
    grass: '#7fae4c',
    speed: 340,
    spawnGap: [520, 900],
    hazards: ['fence', 'hay', 'mud'],
  },
  {
    id: 'pumpkin-field',
    name: 'Pumpkin Field',
    from: 500,
    to: 1000,
    sky: ['#ff9e57', '#e2632f'],
    ground: '#6e4520',
    grass: '#c98a2e',
    speed: 460,
    spawnGap: [440, 780],
    hazards: ['pumpkin', 'knife', 'scarecrow', 'fence'],
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    from: 1000,
    to: 1500,
    sky: ['#7d4a2d', '#4a2418'],
    ground: '#3d2b1f',
    grass: '#a0714f',
    speed: 580,
    spawnGap: [380, 680],
    hazards: ['oven', 'knife-fall', 'rolling-pin', 'pumpkin'],
  },
];

export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#d97b4f',
  turkeyBeak: '#f2a541',
  turkeyWattle: '#c0392b',
  turkeyTail: ['#b5651d', '#d98e32', '#8b4513', '#e0a458'],
  farmerShirt: '#3b6ea5',
  farmerOveralls: '#2f4d6d',
  farmerHat: '#e8d44d',
  farmerSkin: '#f0c297',
  corn: '#ffd94d',
  featherGold: '#ffd94d',
  heart: '#e74c3c',
  hudPanel: 'rgba(40, 20, 8, 0.62)',
  hudText: '#fff3d6',
};
