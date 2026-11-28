// The game's rules and state, with no drawing and no browser in it: the turkey's jump and duck,
// the farmer closing in behind, the oven, the carving knife, the hay bales and fences, the corn,
// the three stages from farmyard to kitchen, and the forest at the end. step() advances one
// fixed step and returns what happened as bit flags, so the caller can react with sound or
// screens without the world knowing about them. Nothing here allocates after createWorld returns.

import {
  CORN,
  ESCAPE_DISTANCE,
  FARMER,
  FIELD,
  LIVES,
  METRES_PER_PIXEL,
  OBSTACLE,
  STAGES,
  TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_JUMP = 16;

const KIND_HAY = 'hay';
const KIND_FENCE = 'fence';
const KIND_OVEN = 'oven';
const KIND_KNIFE = 'knife';

/** The obstacle kinds each stage throws at the turkey. */
const STAGE_KINDS = [
  [KIND_HAY, KIND_FENCE, KIND_HAY, KIND_FENCE],
  [KIND_HAY, KIND_FENCE, KIND_KNIFE, KIND_HAY],
  [KIND_OVEN, KIND_KNIFE, KIND_FENCE, KIND_OVEN],
];

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function turkeyBox(state) {
  // A little narrower than the drawing, so a near miss reads as a near miss, not a hit.
  const height = state.turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
  return {
    x: TURKEY.x - 28,
    y: state.turkey.y - height,
    width: 56,
    height,
  };
}

export function createWorld(random) {
  const turkey = { y: FIELD.groundY, vy: 0, ducking: false, invulnerable: 0, phase: 0 };
  const obstacles = [];
  const corns = [];
  const particles = [];
  const state = {
    turkey,
    obstacles,
    corns,
    particles,
    score: 0,
    distance: 0,
    cornCount: 0,
    dodges: 0,
    lives: LIVES,
    farmerGap: FARMER.startGap,
    speed: STAGES[0].speed,
    stageIndex: 0,
    scrollX: 0,
    time: 0,
    spawnTimer: 1.2,
    cornTimer: 1.8,
    over: false,
    escaped: false,
    // Seconds left to show the "THE BARN!" banner when a stage begins.
    stageBanner: 0,
  };

  function stageFor(distance) {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  function reset() {
    turkey.y = FIELD.groundY;
    turkey.vy = 0;
    turkey.ducking = false;
    turkey.invulnerable = 0;
    turkey.phase = 0;
    obstacles.length = 0;
    corns.length = 0;
    particles.length = 0;
    state.score = 0;
    state.distance = 0;
    state.cornCount = 0;
    state.dodges = 0;
    state.lives = LIVES;
    state.farmerGap = FARMER.startGap;
    state.speed = STAGES[0].speed;
    state.stageIndex = 0;
    state.scrollX = 0;
    state.time = 0;
    state.spawnTimer = 1.2;
    state.cornTimer = 1.8;
    state.over = false;
    state.escaped = false;
    state.stageBanner = 0;
  }

  function spawnObstacle() {
    const kinds = STAGE_KINDS[state.stageIndex];
    const kind = kinds[Math.floor(random.next() * kinds.length)];
    const def = OBSTACLE[kind];
    const obstacle = {
      kind,
      x: FIELD.width + 60,
      width: def.width,
      height: def.height,
      points: def.points,
      passed: false,
      angle: 0,
      swing: random.range(0, Math.PI * 2),
    };
    if (kind === KIND_KNIFE) {
      obstacle.pivotY = 380;
      obstacle.length = 175;
    }
    obstacles.push(obstacle);
  }

  function spawnCorn() {
    const count = 3 + Math.floor(random.next() * 3);
    const baseY = FIELD.groundY - 90 - random.range(0, 90);
    for (let i = 0; i < count; i += 1) {
      corns.push({ x: FIELD.width + 60 + i * 46, y: baseY, taken: false });
    }
  }

  function burst(x, y, colour, count) {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x,
        y,
        vx: random.range(-160, 60),
        vy: random.range(-260, -40),
        life: random.range(0.4, 0.9),
        maxLife: 0.9,
        colour,
        size: random.range(3, 7),
      });
    }
  }

  function hitTurkey() {
    state.lives -= 1;
    state.farmerGap = Math.max(FARMER.catchGap, state.farmerGap - FARMER.hitShrink);
    turkey.invulnerable = TURKEY.invulnerable;
    burst(TURKEY.x, turkey.y - 40, '#e8a33c', 10);
    burst(TURKEY.x, turkey.y - 40, '#ffffff', 6);
    if (state.lives <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  /**
   * One fixed step. `jump` starts a hop when the turkey is on the ground, `duck` holds the
   * crouch. With `harmless` set (the title screen's backdrop) the world scrolls and the turkey
   * idles, but nothing spawns, scores or catches.
   */
  function step(dt, jump, duck, harmless = false) {
    let events = 0;
    state.time += dt;

    if (harmless) {
      state.scrollX += 60 * dt;
      turkey.phase += dt * 6;
      return events;
    }

    const stage = STAGES[state.stageIndex];
    state.speed = stage.speed;

    // The turkey's jump and duck.
    const onGround = turkey.y >= FIELD.groundY;
    if (jump && onGround) {
      turkey.vy = TURKEY.jumpVelocity;
      events |= EVENT_JUMP;
    }
    turkey.ducking = duck && onGround;
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= FIELD.groundY) {
      turkey.y = FIELD.groundY;
      turkey.vy = 0;
    }
    turkey.phase += dt * (onGround ? 11 : 4);
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);

    // The run itself: distance, score, the farmer's drift, the stage.
    state.distance += state.speed * dt * METRES_PER_PIXEL;
    state.score += state.speed * dt * 0.05;
    state.scrollX += state.speed * dt;
    state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.driftBack * dt);
    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.stageBanner = 2;
    }
    if (state.stageBanner > 0) state.stageBanner = Math.max(0, state.stageBanner - dt);

    // Spawning: obstacles on the stage's clock, corn in little arcs.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      const last = obstacles[obstacles.length - 1];
      // Room to land from one jump and take off for the next: never stack obstacles.
      if (!last || last.x < FIELD.width - 420) {
        spawnObstacle();
        state.spawnTimer = random.range(stage.spawnMin, stage.spawnMax);
      } else {
        state.spawnTimer = 0.25;
      }
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCorn();
      state.cornTimer = CORN.interval + random.next() * CORN.intervalJitter;
    }

    // Obstacles move left; the swinging knife's blade sweeps; hits and dodges resolve.
    const box = turkeyBox(state);
    for (let i = obstacles.length - 1; i >= 0; i -= 1) {
      const obstacle = obstacles[i];
      obstacle.x -= state.speed * dt;
      if (obstacle.kind === KIND_KNIFE) {
        obstacle.swing += dt * 2.4;
        obstacle.angle = Math.sin(obstacle.swing) * 0.55;
      }
      if (obstacle.x + obstacle.width < -80) {
        obstacles.splice(i, 1);
        continue;
      }
      if (!obstacle.passed && obstacle.x + obstacle.width < TURKEY.x - TURKEY.width / 2) {
        obstacle.passed = true;
        state.dodges += 1;
        state.score += obstacle.points;
      }
      if (turkey.invulnerable > 0) continue;
      let hit = false;
      if (obstacle.kind === KIND_KNIFE) {
        // The blade tip is the danger: a small circle at the end of the swinging blade.
        // Standing under the vertical blade is a hit; ducking clears it by a whisker.
        const tipX = obstacle.x + obstacle.width / 2 + Math.sin(obstacle.angle) * obstacle.length;
        const tipY = obstacle.pivotY + Math.cos(obstacle.angle) * obstacle.length;
        const cx = Math.max(box.x, Math.min(tipX, box.x + box.width));
        const cy = Math.max(box.y, Math.min(tipY, box.y + box.height));
        hit = (tipX - cx) ** 2 + (tipY - cy) ** 2 < 16 ** 2;
      } else {
        hit = overlaps(box, {
          x: obstacle.x,
          y: FIELD.groundY - obstacle.height,
          width: obstacle.width,
          height: obstacle.height,
        });
      }
      if (hit) {
        events |= hitTurkey();
        obstacles.splice(i, 1);
        if (state.over) return events;
      }
    }

    // Corn: drift left, bob, and get eaten.
    for (let i = corns.length - 1; i >= 0; i -= 1) {
      const corn = corns[i];
      corn.x -= state.speed * dt;
      if (corn.x < -40) {
        corns.splice(i, 1);
        continue;
      }
      const cob = { x: corn.x - 14, y: corn.y - 16, width: 28, height: 32 };
      if (overlaps(box, cob)) {
        corns.splice(i, 1);
        state.cornCount += 1;
        state.score += CORN.points;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cornPushback);
        burst(corn.x, corn.y, '#f2c94c', 6);
        events |= EVENT_CORN;
      }
    }

    // Particles fade.
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // The escape: the forest at the end of the run.
    if (state.distance >= ESCAPE_DISTANCE) {
      state.distance = ESCAPE_DISTANCE;
      state.escaped = true;
      state.over = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, stageFor };
}
