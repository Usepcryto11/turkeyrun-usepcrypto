// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. The HUD
// (score, corn, distance to the forest, lives, stage) is canvas text and shapes; the title and
// end screens are panels over the running world. draw() returns the clickable buttons for the
// frame, so input can tell a button click from a jump click.

import { ESCAPE_DISTANCE, FIELD, FONT, LIVES, PALETTE, STAGES, TURKEY, WARNING_GAP } from './config.js';
import { drawBackground, drawCorn, drawFarmer, drawFence, drawHayBale, drawKnife, drawOven, drawTurkey } from './sprites.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const BUTTON = { width: 300, height: 64 };

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'left', weight = '') {
    const key = `${weight}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function panel(x, y, w, h, radius = 18) {
    context.fillStyle = PALETTE.panel;
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + w, y, x + w, y + h, radius);
    context.arcTo(x + w, y + h, x, y + h, radius);
    context.arcTo(x, y + h, x, y, radius);
    context.arcTo(x, y, x + w, y, radius);
    context.closePath();
    context.fill();
  }

  function button(id, label, cx, cy) {
    const x = cx - BUTTON.width / 2;
    const y = cy - BUTTON.height / 2;
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.moveTo(x + 14, y);
    context.arcTo(x + BUTTON.width, y, x + BUTTON.width, y + BUTTON.height, 14);
    context.arcTo(x + BUTTON.width, y + BUTTON.height, x, y + BUTTON.height, 14);
    context.arcTo(x, y + BUTTON.height, x, y, 14);
    context.arcTo(x, y, x + BUTTON.width, y, 14);
    context.closePath();
    context.fill();
    context.fillStyle = '#3a2410';
    text(label, cx, cy + 9, 28, '#3a2410', 'center', '700 ');
    return { id, x, y, w: BUTTON.width, h: BUTTON.height };
  }

  /** A heart: filled red while the life lasts, an outline once it is spent. */
  function heart(x, y, size, filled) {
    context.save();
    context.translate(x, y);
    context.scale(size / 20, size / 20);
    context.beginPath();
    context.moveTo(0, 6);
    context.bezierCurveTo(-11, -5, -20, 4, 0, 16);
    context.bezierCurveTo(20, 4, 11, -5, 0, 6);
    context.closePath();
    if (filled) {
      context.fillStyle = '#ff5a3c';
      context.fill();
    } else {
      context.strokeStyle = 'rgba(255,246,232,0.7)';
      context.lineWidth = 2;
      context.stroke();
    }
    context.restore();
  }

  function drawWorld(state) {
    const stage = state.escaped ? 3 : state.stageIndex;
    drawBackground(context, stage, state.scrollX, state.time);
    // The farmer, chasing from behind: his front edge sits `farmerGap` behind the turkey.
    const farmerX = TURKEY.x - 34 - state.farmerGap;
    drawFarmer(context, farmerX, FIELD.groundY, state.time * 11);
    // Corn, then obstacles, then the turkey, then the particles.
    for (const corn of state.corns) drawCorn(context, corn.x, corn.y, 26, state.time);
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === 'hay') drawHayBale(context, obstacle.x, FIELD.groundY, obstacle.width, obstacle.height);
      else if (obstacle.kind === 'fence') drawFence(context, obstacle.x, FIELD.groundY, obstacle.width, obstacle.height);
      else if (obstacle.kind === 'oven') drawOven(context, obstacle.x, FIELD.groundY, obstacle.width, obstacle.height, state.time);
      else if (obstacle.kind === 'knife') {
        // The pivot hangs from a beam above the run.
        context.strokeStyle = '#3a2a18';
        context.lineWidth = 5;
        context.beginPath();
        context.moveTo(obstacle.x + obstacle.width / 2, 0);
        context.lineTo(obstacle.x + obstacle.width / 2, obstacle.pivotY);
        context.stroke();
        drawKnife(context, obstacle.x + obstacle.width / 2, obstacle.pivotY, obstacle.angle, obstacle.length);
      }
    }
    const blink = state.turkey.invulnerable > 0 && Math.floor(state.turkey.invulnerable * 10) % 2 === 0;
    drawTurkey(context, TURKEY.x, state.turkey.y, {
      phase: state.turkey.phase,
      airborne: state.turkey.y < FIELD.groundY,
      ducking: state.turkey.ducking,
      blink,
    });
    for (const p of state.particles) {
      context.globalAlpha = Math.max(0, p.life / p.maxLife);
      context.fillStyle = p.colour;
      context.beginPath();
      context.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    // The farmer is close: flash the warning.
    if (!state.over && state.farmerGap < WARNING_GAP && Math.floor(state.time * 4) % 2 === 0) {
      text("HE'S CLOSE!", TURKEY.x - 60, 170, 30, PALETTE.danger, 'center', '800 ');
    }
    // A fresh stage: announce it with a banner that fades as it counts down.
    if (state.stageBanner > 0 && !state.over) {
      context.globalAlpha = Math.min(1, state.stageBanner);
      text(STAGES[state.stageIndex].name, 640, 300, 64, PALETTE.gold, 'center', '800 ');
      context.globalAlpha = 1;
    }
  }

  function drawHud(state, muted) {
    // Top bar: score and corn on the left, lives on the right.
    panel(16, 12, 300, 52, 12);
    text(`SCORE ${Math.floor(state.score)}`, 32, 48, 26, PALETTE.text, 'left', '700 ');
    text(`🌽 ${state.cornCount}`, 224, 48, 24, PALETTE.corn, 'left', '700 ');
    panel(FIELD.width - 216, 12, 200, 52, 12);
    for (let i = 0; i < LIVES; i += 1) heart(FIELD.width - 188 + i * 34, 26, 22, i < state.lives);
    text(muted ? 'MUTED (M)' : 'SOUND (M)', FIELD.width - 16, 96, 16, PALETTE.text, 'right');
    // The road to the forest: a dark pill holds the stage name, the bar and the distance.
    panel(352, 8, 576, 76, 12);
    const barX = 368;
    const barW = FIELD.width - 736;
    const barY = 34;
    text(STAGES[state.stageIndex].name, 640, 26, 20, PALETTE.gold, 'center', '700 ');
    context.fillStyle = 'rgba(43, 26, 16, 0.55)';
    context.fillRect(barX, barY, barW, 16);
    context.fillStyle = PALETTE.gold;
    context.fillRect(barX, barY, barW * Math.min(1, state.distance / ESCAPE_DISTANCE), 16);
    context.strokeStyle = PALETTE.text;
    context.lineWidth = 2;
    context.strokeRect(barX, barY, barW, 16);
    text('🏠', barX - 8, barY + 14, 18, PALETTE.text, 'right');
    text('🌲', barX + barW + 10, barY + 14, 18, PALETTE.text, 'left');
    text(`${Math.floor(state.distance)}m / ${ESCAPE_DISTANCE}m`, 640, barY + 38, 16, PALETTE.text, 'center');
  }

  function drawTitle(state, best) {
    drawWorld(state);
    context.fillStyle = 'rgba(43, 26, 16, 0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // The chase, big on the left of the panel: the turkey fleeing, the farmer behind it.
    context.save();
    context.translate(150, 600);
    context.scale(1.6, 1.6);
    drawTurkey(context, 0, 0, { phase: state.time * 8 });
    context.restore();
    context.save();
    context.translate(52, 600);
    context.scale(1.35, 1.35);
    drawFarmer(context, 0, 0, state.time * 11);
    context.restore();
    panel(290, 84, 700, 420, 24);
    text('TURKEY RUN', 640, 176, 84, PALETTE.gold, 'center', '800 ');
    text('Escape Thanksgiving dinner!', 640, 222, 30, PALETTE.text, 'center');
    text('The farmer is after you. Dodge the oven and the carving knife,', 640, 272, 22, PALETTE.muted, 'center');
    text('grab the corn to slow him down, and run 1500m to the forest.', 640, 302, 22, PALETTE.muted, 'center');
    text('SPACE / CLICK — jump      ↓ — duck under the knife', 640, 352, 22, PALETTE.text, 'center', '600 ');
    text('P — pause      M — mute', 640, 384, 22, PALETTE.text, 'center', '600 ');
    if (best > 0) text(`BEST SCORE ${best}`, 640, 424, 22, PALETTE.corn, 'center', '700 ');
    const buttons = [button('start', '▶  START THE RUN', 640, 466)];
    return buttons;
  }

  function drawEnd(state, best, caught) {
    drawWorld(state);
    context.fillStyle = caught ? 'rgba(60, 10, 5, 0.55)' : 'rgba(20, 50, 25, 0.5)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(290, 120, 700, 400, 24);
    if (caught) {
      text('CAUGHT!', 640, 216, 84, PALETTE.danger, 'center', '800 ');
      text('The farmer got you — Thanksgiving dinner is served...', 640, 264, 24, PALETTE.text, 'center');
      text(`You ran ${Math.floor(state.distance)}m of ${ESCAPE_DISTANCE}m.`, 640, 300, 22, PALETTE.muted, 'center');
    } else {
      text('ESCAPED!', 640, 216, 84, '#7de38a', 'center', '800 ');
      text('You made it to the forest — free at last!', 640, 264, 24, PALETTE.text, 'center');
      text('No Thanksgiving dinner for this turkey. Gobble gobble!', 640, 300, 22, PALETTE.muted, 'center');
    }
    text(`SCORE ${Math.floor(state.score)}`, 640, 352, 30, PALETTE.gold, 'center', '700 ');
    text(`BEST ${Math.max(best, Math.floor(state.score))}    •    CORN ${state.cornCount}    •    DODGES ${state.dodges}`, 640, 392, 20, PALETTE.muted, 'center');
    const buttons = [button('restart', '↻  RUN AGAIN', 640, 462)];
    return buttons;
  }

  /** Paint one frame and return the clickable buttons for this frame. */
  function draw(state, screen, best, muted = false) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = '#2b1a10';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    if (screen === SCREEN_TITLE) return drawTitle(state, best);
    drawWorld(state);
    drawHud(state, muted);
    if (screen === SCREEN_PAUSED) {
      context.fillStyle = 'rgba(43, 26, 16, 0.6)';
      context.fillRect(0, 0, FIELD.width, FIELD.height);
      panel(440, 250, 400, 200, 24);
      text('PAUSED', 640, 330, 56, PALETTE.text, 'center', '800 ');
      text('Press P or click to keep running', 640, 380, 22, PALETTE.muted, 'center');
      return [button('resume', '▶  RESUME', 640, 420)];
    }
    if (screen === SCREEN_CAUGHT) return drawEnd(state, best, true);
    if (screen === SCREEN_ESCAPED) return drawEnd(state, best, false);
    return [];
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
