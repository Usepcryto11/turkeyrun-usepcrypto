// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 616 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The turkey: a fixed x, a jump arc, and a duck that shrinks its hit box. */
export const TURKEY = {
  x: 300,
  width: 64,
  height: 62,
  duckHeight: 38,
  jumpVelocity: -1000,
  gravity: 2200,
  invulnerable: 1.6,
};

/** The farmer: how far behind the turkey he starts, and how the gap moves. */
export const FARMER = {
  startGap: 150,
  catchGap: 8,
  hitShrink: 52,
  cornPushback: 14,
  maxGap: 210,
  driftBack: 7,
};

export const LIVES = 3;

/** Below this gap the farmer is close enough to flash the warning. */
export const WARNING_GAP = 70;

/** Metres of running from the farmyard to the forest. Reaching them is the escape. */
export const ESCAPE_DISTANCE = 1500;
export const METRES_PER_PIXEL = 1 / 46;

/** Three stages of the escape: farmyard, barn, kitchen. Each names its own palette. */
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 500, speed: 300, spawnMin: 0.95, spawnMax: 1.5 },
  { name: 'THE BARN', from: 500, to: 1000, speed: 350, spawnMin: 0.8, spawnMax: 1.3 },
  { name: 'THE KITCHEN', from: 1000, to: 1500, speed: 405, spawnMin: 0.68, spawnMax: 1.1 },
];

export const OBSTACLE = {
  hay: { width: 58, height: 52, points: 10 },
  fence: { width: 66, height: 58, points: 10 },
  oven: { width: 96, height: 118, points: 25 },
  knife: { width: 34, height: 150, points: 25 },
};

export const CORN = {
  size: 26,
  points: 25,
  interval: 2.6,
  intervalJitter: 1.2,
};

export const PALETTE = {
  // Autumn farmyard.
  skyTop: '#f7b733',
  skyMid: '#fc9d5c',
  skyLow: '#f7d9a0',
  sun: '#fff3b0',
  hillFar: '#b98a4a',
  hillNear: '#8a6a35',
  ground: '#7a5230',
  groundTop: '#a06a3a',
  grass: '#5d8a3c',
  grassDark: '#47702e',
  barn: '#a03d2d',
  barnRoof: '#7c2f22',
  // Barn interior.
  barnWall: '#6e4a2f',
  barnWallDark: '#54371f',
  barnBeam: '#3e2a18',
  hay: '#e8b84c',
  // Kitchen.
  kitchenWall: '#e8dcc8',
  kitchenTile: '#c9b18c',
  kitchenFloor: '#8a6a4a',
  // Forest (escape).
  forestSkyTop: '#2e6b4f',
  forestSkyLow: '#9fd6a8',
  forestFar: '#3f7d5a',
  forestNear: '#2a5c3d',
  forestGround: '#4a6b35',
  // The cast.
  turkeyBody: '#8a5230',
  turkeyWing: '#6e3f22',
  turkeyHead: '#e8e0d0',
  turkeyBeak: '#e8a33c',
  turkeyWattle: '#e5534b',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c94f32', '#f2c94c'],
  farmerShirt: '#c94f32',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#e8b98a',
  farmerHat: '#e8c84c',
  farmerHatBand: '#7a4a26',
  ovenBody: '#5a6068',
  ovenDoor: '#2e3238',
  ovenFire: '#ff7a2a',
  knifeBlade: '#d7dde6',
  knifeEdge: '#f4f7fa',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  cornHusk: '#5d8a3c',
  panel: 'rgba(43, 26, 16, 0.82)',
  text: '#fff6e8',
  muted: '#e8cfa8',
  danger: '#ff5a3c',
  gold: '#ffc94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
