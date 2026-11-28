// All of the game's art, drawn here with canvas paths: the turkey, the farmer, the oven, the
// carving knife, the hay bales, the fences, the corn, and the four places the run passes
// through (farmyard, barn, kitchen, forest). No image files, no copied art.

import { FIELD, PALETTE } from './config.js';

function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

/** The hero: a plump brown turkey, facing right, mid-stride. x,y is the ground under its feet. */
export function drawTurkey(ctx, x, y, opts = {}) {
  const { phase = 0, airborne = false, ducking = false, blink = false } = opts;
  if (blink) return;
  const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.6;
  // All coordinates below are relative to the feet (the context is translated to x, y).
  const bodyY = ducking ? -26 : -40;
  const squash = ducking ? 0.72 : 1;

  ctx.save();
  ctx.translate(x, y);
  // Tail feathers fanned behind the body.
  ctx.save();
  ctx.translate(-26, bodyY - 6);
  ctx.rotate(-0.5);
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
    ellipse(ctx, -16, 0, 8, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ellipse(ctx, -16, -14, 3, 8);
    ctx.restore();
  }
  ctx.restore();
  // Legs: two orange sticks, alternating while running, tucked while airborne.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legLift = airborne ? 12 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, bodyY + 16);
  ctx.lineTo(-6 + Math.sin(phase) * 10, -2 - legLift);
  ctx.moveTo(6, bodyY + 16);
  ctx.lineTo(6 - Math.sin(phase) * 10 + legSwing * 6, -2 - legLift);
  ctx.stroke();
  // Body: a plump ellipse, squashed while ducking.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.save();
  ctx.translate(0, bodyY);
  ctx.scale(1, squash);
  ellipse(ctx, 0, 0, 34, 26);
  ctx.restore();
  // Wing, flapping a little with the stride.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.save();
  ctx.translate(-4, bodyY - 2);
  ctx.rotate(Math.sin(phase) * 0.25 - (airborne ? 0.4 : 0));
  ellipse(ctx, 0, 0, 18, 11, -0.3);
  ctx.restore();
  // Head, beak, wattle and eye.
  const headX = ducking ? 26 : 30;
  const headY = ducking ? bodyY - 18 : bodyY - 34;
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, headX, headY, 13, 12);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 2);
  ctx.lineTo(headX + 10, headY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, headX + 12, headY + 10, 4, 8, 0.2);
  ctx.fillStyle = '#202020';
  ellipse(ctx, headX + 5, headY - 3, 2.5, 2.5);
  ctx.restore();
}

/** The farmer, chasing from the left with a net: straw hat, red shirt, blue overalls. */
export function drawFarmer(ctx, x, y, phase = 0) {
  const legSwing = Math.sin(phase) * 0.7;
  // All coordinates below are relative to the feet (the context is translated to x, y).
  const bodyY = -78;
  ctx.save();
  ctx.translate(x, y);
  // Legs pumping.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, bodyY + 34);
  ctx.lineTo(-4 + legSwing * 16, -2);
  ctx.moveTo(6, bodyY + 34);
  ctx.lineTo(6 - legSwing * 16, -2);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -16, bodyY + 2, 34, 40, 8);
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -18, bodyY - 22, 38, 30, 8);
  // Arms: one pumping, one reaching forward with the net.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, bodyY - 14);
  ctx.lineTo(-26, bodyY + 2 + legSwing * 8);
  ctx.moveTo(16, bodyY - 14);
  ctx.lineTo(38, bodyY - 26);
  ctx.stroke();
  // The net, held out in front.
  ctx.strokeStyle = '#d8c8a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(38, bodyY - 26);
  ctx.lineTo(58, bodyY - 44);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(58, bodyY - 48, 16, 12, 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(48, bodyY - 56);
  ctx.lineTo(68, bodyY - 40);
  ctx.moveTo(68, bodyY - 56);
  ctx.lineTo(48, bodyY - 40);
  ctx.stroke();
  // Head with straw hat and an angry moustache.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 4, bodyY - 36, 14, 14);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 4, bodyY - 48, 22, 6);
  ellipse(ctx, 4, bodyY - 54, 12, 9);
  ctx.fillStyle = PALETTE.farmerHatBand;
  ctx.fillRect(-8, bodyY - 52, 24, 4);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-2, bodyY - 30, 14, 4);
  ctx.fillStyle = '#202020';
  ellipse(ctx, 10, bodyY - 40, 2.5, 2.5);
  // Angry eyebrow.
  ctx.strokeStyle = '#5a3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, bodyY - 46);
  ctx.lineTo(14, bodyY - 43);
  ctx.stroke();
  ctx.restore();
}

/** The oven: a hot grey box with a glowing door. x,y is its bottom-left corner. */
export function drawOven(ctx, x, y, w, h, time = 0) {
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, x, y - h, w, h, 8);
  ctx.fillStyle = '#3a3f46';
  ctx.fillRect(x + 8, y - h - 14, 26, 14);
  // Fire glowing in the oven window, flickering with time.
  const flicker = 0.7 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
  ctx.fillStyle = PALETTE.ovenDoor;
  roundRect(ctx, x + 14, y - h + 34, w - 28, 44, 6);
  ctx.fillStyle = `rgba(255, 122, 42, ${flicker})`;
  roundRect(ctx, x + 20, y - h + 40, w - 40, 32, 4);
  ctx.fillStyle = '#ffd23c';
  roundRect(ctx, x + 24, y - h + 56, w - 48, 8, 3);
  // Knobs and a handle, plus a HOT warning sign so the oven reads as danger at a glance.
  ctx.fillStyle = '#c9ced6';
  for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 24 + i * 24, y - h + 18, 5, 5);
  ctx.fillStyle = '#e5534b';
  roundRect(ctx, x + w / 2 - 26, y - h - 34, 52, 20, 5);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, y - h - 20);
  ctx.fillStyle = '#2e3238';
  ctx.fillRect(x + 12, y - h + 30, w - 24, 3);
  // Heat shimmer above the chimney.
  ctx.strokeStyle = 'rgba(255, 180, 90, 0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const sx = x + 14 + i * 10;
    ctx.beginPath();
    ctx.moveTo(sx, y - h - 16);
    ctx.quadraticCurveTo(sx + 6, y - h - 30, sx, y - h - 42 - Math.sin(time * 6 + i) * 4);
    ctx.stroke();
  }
}

/** The carving knife, swinging from a pivot above: duck under the blade. */
export function drawKnife(ctx, pivotX, pivotY, angle, length = 150) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -7, 0, 14, 34, 6);
  ctx.fillStyle = '#5a3a1a';
  for (let i = 0; i < 2; i += 1) ellipse(ctx, 0, 10 + i * 14, 2.5, 2.5);
  // Blade, tapering to a point.
  const blade = ctx.createLinearGradient(-8, 34, 8, 34);
  blade.addColorStop(0, PALETTE.knifeBlade);
  blade.addColorStop(0.5, PALETTE.knifeEdge);
  blade.addColorStop(1, PALETTE.knifeBlade);
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-8, 34);
  ctx.lineTo(8, 34);
  ctx.lineTo(4, length - 16);
  ctx.lineTo(0, length);
  ctx.lineTo(-4, length - 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A round hay bale with twine bands. x,y is its bottom-left corner. */
export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.hay;
  ellipse(ctx, x + w / 2, y - h / 2, w / 2, h / 2);
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - h);
  ctx.lineTo(x + w / 2, y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 80, 20, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + i * 9, y - h + 10);
    ctx.lineTo(x + 12 + i * 9, y - 8);
    ctx.stroke();
  }
}

/** A wooden fence: two posts and two rails. x,y is its bottom-left corner. */
export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(x, y - h, 10, h);
  ctx.fillRect(x + w - 10, y - h, 10, h);
  ctx.fillStyle = '#a07a44';
  ctx.fillRect(x, y - h + 12, w, 9);
  ctx.fillRect(x, y - h + 34, w, 9);
  ctx.fillStyle = '#6e4a2f';
  ctx.fillRect(x, y - h - 4, 10, 6);
  ctx.fillRect(x + w - 10, y - h - 4, 10, 6);
}

/** A corn cob, bobbing: yellow kernels in a green husk. */
export function drawCorn(ctx, x, y, size, time = 0) {
  const bob = Math.sin(time * 4 + x) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-size / 2, 4);
  ctx.lineTo(-size / 2 - 6, size / 2);
  ctx.lineTo(-size / 2 + 4, size / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size / 2, 4);
  ctx.lineTo(size / 2 + 6, size / 2);
  ctx.lineTo(size / 2 - 4, size / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ellipse(ctx, 0, 0, size / 2 - 2, size / 2 + 2);
  ctx.fillStyle = '#d9a82e';
  for (let row = -1; row <= 1; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ellipse(ctx, col * 6, row * 8, 2, 3);
    }
  }
  ctx.restore();
}

/** A drifting cloud, drawn from three puffs. */
function drawCloud(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  ellipse(ctx, x, y, 34 * scale, 16 * scale);
  ellipse(ctx, x - 22 * scale, y + 5 * scale, 22 * scale, 12 * scale);
  ellipse(ctx, x + 24 * scale, y + 5 * scale, 24 * scale, 13 * scale);
}

/**
 * The world behind the run. stage 0 is the farmyard, 1 the barn, 2 the kitchen, 3 the forest.
 * scrollX moves the near layers; far layers move slower, for parallax.
 */
export function drawBackground(ctx, stage, scrollX, time) {
  const W = FIELD.width;
  const H = FIELD.height;
  const groundY = FIELD.groundY;

  if (stage === 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = PALETTE.sun;
    ellipse(ctx, 1060, 110, 46, 46);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ellipse(ctx, 1060, 110, 70, 70);
    drawCloud(ctx, 240 - ((scrollX * 0.08) % 1400), 110, 1, 'rgba(255,246,232,0.9)');
    drawCloud(ctx, 900 - ((scrollX * 0.12 + 300) % 1400), 70, 0.8, 'rgba(255,246,232,0.8)');
    // Distant hills and the red barn.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(320, groundY - 150, 700, groundY - 60);
    ctx.quadraticCurveTo(1000, groundY - 10, W, groundY - 70);
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
    const barnX = 820 - ((scrollX * 0.25) % 1600);
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(barnX, groundY - 150, 170, 150);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 12, groundY - 150);
    ctx.lineTo(barnX + 85, groundY - 205);
    ctx.lineTo(barnX + 182, groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(barnX + 66, groundY - 90, 38, 90);
    // Near hill and the ground.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(500, groundY - 46, W, groundY - 14);
    ctx.lineTo(W, groundY);
    ctx.closePath();
    ctx.fill();
  } else if (stage === 1) {
    // Inside the barn: wooden plank walls, beams, hay and a hanging lantern.
    ctx.fillStyle = PALETTE.barnWall;
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = PALETTE.barnWallDark;
    for (let x = 0; x < W; x += 90) ctx.fillRect(x, 0, 5, groundY);
    ctx.fillStyle = PALETTE.barnBeam;
    ctx.fillRect(0, 96, W, 18);
    ctx.fillRect(0, 300, W, 14);
    ctx.fillStyle = 'rgba(255, 220, 130, 0.12)';
    ctx.beginPath();
    ctx.moveTo(640, 114);
    ctx.lineTo(420, groundY);
    ctx.lineTo(860, groundY);
    ctx.closePath();
    ctx.fill();
    // Hay bales stacked in the back.
    ctx.fillStyle = PALETTE.hay;
    ellipse(ctx, 180, groundY - 40, 90, 40);
    ellipse(ctx, 1120, groundY - 40, 90, 40);
    ellipse(ctx, 180, groundY - 110, 70, 34);
    // The lantern sways gently.
    const sway = Math.sin(time * 1.4) * 6;
    ctx.strokeStyle = '#2e2018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 114);
    ctx.lineTo(640 + sway, 150);
    ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    roundRect(ctx, 640 + sway - 14, 150, 28, 34, 5);
    ctx.fillStyle = `rgba(255, 210, 60, ${0.75 + Math.sin(time * 7) * 0.1})`;
    ellipse(ctx, 640 + sway, 167, 9, 12);
  } else if (stage === 2) {
    // The kitchen: tiled wall, a window on the night, hanging pots, a counter.
    ctx.fillStyle = PALETTE.kitchenWall;
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = PALETTE.kitchenTile;
    for (let y = 0; y < groundY - 150; y += 46) {
      for (let x = (y / 46) % 2 === 0 ? 0 : 34; x < W; x += 68) {
        ctx.fillRect(x, y, 64, 42);
      }
    }
    // Window with the night sky outside.
    ctx.fillStyle = '#2b3a5c';
    roundRect(ctx, 880, 90, 260, 190, 10);
    ctx.fillStyle = '#f7e8c8';
    ellipse(ctx, 1080, 140, 22, 22);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 930, 130, 2, 2);
    ellipse(ctx, 980, 200, 2, 2);
    ellipse(ctx, 1050, 230, 2, 2);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1010, 90);
    ctx.lineTo(1010, 280);
    ctx.moveTo(880, 185);
    ctx.lineTo(1140, 185);
    ctx.stroke();
    // Hanging pots and a shelf of jars.
    ctx.strokeStyle = '#5a6068';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const px = 180 + i * 110;
      ctx.beginPath();
      ctx.moveTo(px, 60);
      ctx.lineTo(px, 96);
      ctx.stroke();
      ctx.fillStyle = '#3a3f46';
      ellipse(ctx, px, 116, 30, 20);
    }
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(120, 330, 420, 14);
    ctx.fillStyle = '#c94f32';
    ellipse(ctx, 180, 312, 18, 18);
    ctx.fillStyle = '#5d8a3c';
    ellipse(ctx, 260, 312, 18, 18);
    ctx.fillStyle = '#e8c84c';
    ellipse(ctx, 340, 312, 18, 18);
    // Counter and floor.
    ctx.fillStyle = '#6e4a2f';
    ctx.fillRect(0, groundY - 150, W, 150);
    ctx.fillStyle = PALETTE.kitchenFloor;
    ctx.fillRect(0, groundY - 8, W, H - groundY + 8);
  } else {
    // The forest: green sky, layered trees, falling leaves, soft ground.
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, PALETTE.forestSkyTop);
    sky.addColorStop(1, PALETTE.forestSkyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);
    ctx.fillStyle = PALETTE.sun;
    ellipse(ctx, 200, 100, 40, 40);
    ctx.fillStyle = PALETTE.forestFar;
    for (let i = 0; i < 9; i += 1) {
      const tx = ((i * 173 - scrollX * 0.15) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.moveTo(tx, groundY - 120);
      ctx.lineTo(tx + 55, groundY - 300);
      ctx.lineTo(tx + 110, groundY - 120);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.forestNear;
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 211 - scrollX * 0.35) % 1500 + 1500) % 1500 - 110;
      ctx.beginPath();
      ctx.moveTo(tx, groundY - 40);
      ctx.lineTo(tx + 70, groundY - 260);
      ctx.lineTo(tx + 140, groundY - 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(tx + 62, groundY - 46, 16, 46);
      ctx.fillStyle = PALETTE.forestNear;
    }
    // Falling leaves.
    ctx.fillStyle = 'rgba(232, 163, 60, 0.8)';
    for (let i = 0; i < 8; i += 1) {
      const lx = (i * 167 + time * 30) % 1400 - 60;
      const ly = (i * 97 + time * 55) % 620;
      ellipse(ctx, lx, ly, 6, 3, time + i);
    }
  }

  // The ground strip, shared by every stage.
  ctx.fillStyle = stage === 2 ? PALETTE.kitchenFloor : PALETTE.ground;
  ctx.fillRect(0, groundY, W, H - groundY);
  ctx.fillStyle = stage === 2 ? '#a07a54' : PALETTE.groundTop;
  ctx.fillRect(0, groundY, W, 10);
  if (stage !== 2) {
    ctx.fillStyle = PALETTE.grass;
    for (let i = 0; i < 26; i += 1) {
      const gx = ((i * 97 - scrollX) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(gx, groundY + 10);
      ctx.lineTo(gx + 6, groundY - 6);
      ctx.lineTo(gx + 12, groundY + 10);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (stage === 0) {
    // A fence line scrolling past in the farmyard.
    ctx.fillStyle = '#8a6a3a';
    for (let i = 0; i < 8; i += 1) {
      const fx = ((i * 190 - scrollX) % 1520 + 1520) % 1520 - 120;
      ctx.fillRect(fx, groundY - 52, 8, 52);
    }
    ctx.fillStyle = '#a07a44';
    ctx.fillRect(0, groundY - 44, W, 7);
    ctx.fillRect(0, groundY - 24, W, 7);
  }
}
