// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot (jump
// the obstacle ahead, duck under a swinging knife), so the frame is what a real game looks like
// and the same seed always gives the same frame.

import { FIELD, STEP, TURKEY } from './config.js';
import { EVENT_CAUGHT, EVENT_ESCAPED } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_SECONDS = 12;
const LIMIT_SECONDS = 400;

/** The nearest obstacle still able to reach the turkey, or null. */
function nextObstacle(state) {
  let best = null;
  for (const obstacle of state.obstacles) {
    // A swinging knife's blade reaches about 90px past its body: track it until the tip
    // has swept past the turkey, not merely until its body has.
    const reach = obstacle.kind === 'knife' ? 90 : 0;
    if (obstacle.x + obstacle.width + reach < TURKEY.x - 40) continue;
    if (best === null || obstacle.x < best.x) best = obstacle;
  }
  return best;
}

/**
 * A competent player: jump the hay, fence or oven ahead of you, duck under a swinging knife.
 * The jump arc is long, so the hop starts late: the turkey must still be high when the
 * obstacle slides under it — about 120px out for a hay bale or fence, 90px for the tall oven.
 * Returns {jump, duck} for this step.
 */
function autopilot(state) {
  const obstacle = nextObstacle(state);
  if (obstacle === null) return { jump: false, duck: false };
  const distance = obstacle.x - TURKEY.x;
  const onGround = state.turkey.y >= FIELD.groundY;
  if (obstacle.kind === 'knife') {
    return { jump: false, duck: distance < 300 };
  }
  const trigger = obstacle.kind === 'oven' ? 90 : 120;
  return { jump: onGround && distance < trigger && distance > -20, duck: false };
}

/** A player who never jumps and never ducks: caught out by the first obstacles. */
function sleepyPilot() {
  return { jump: false, duck: false };
}

/**
 * Set `world` to the named scene (title, play, caught or escaped; any other name is title) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'caught' && name !== 'escaped') {
    for (let index = 0; index < 5 / STEP; index += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE, best: 1250 };
  }
  if (name === 'play') {
    // Run until the frame is busy: an obstacle in view, the farmer on screen, corn in the air.
    for (let index = 0; index < PLAY_SECONDS / STEP; index += 1) {
      const move = autopilot(world.state);
      world.step(STEP, move.jump, move.duck);
    }
    for (let index = 0; index < 18 / STEP; index += 1) {
      const move = autopilot(world.state);
      world.step(STEP, move.jump, move.duck);
      const busy = world.state.obstacles.some((o) => o.x > 380 && o.x < 980);
      if (busy) break;
    }
    // End the frame mid-hop, so the turkey reads as jumping, not standing.
    if (world.state.turkey.y >= FIELD.groundY) {
      world.step(STEP, true, false);
      for (let index = 0; index < 8; index += 1) world.step(STEP, false, false);
    }
    // No post-hit blink in a still frame: the turkey must be visible.
    world.state.turkey.invulnerable = 0;
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'caught') {
    for (let index = 0; index < LIMIT_SECONDS / STEP; index += 1) {
      const move = sleepyPilot();
      if (world.step(STEP, move.jump, move.duck) & EVENT_CAUGHT) break;
    }
    return { screen: SCREEN_CAUGHT, best: 1250 };
  }
  // Escaped: a full run to the forest, competently played.
  for (let index = 0; index < LIMIT_SECONDS / STEP; index += 1) {
    const move = autopilot(world.state);
    if (world.step(STEP, move.jump, move.duck) & EVENT_ESCAPED) break;
  }
  return { screen: SCREEN_ESCAPED, best: 1250 };
}
