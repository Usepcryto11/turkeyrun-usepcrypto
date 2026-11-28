// Keyboard and pointer input for a runner: one-shot presses (jump, start, restart, pause,
// mute) are queued as bit flags and taken once by the loop, so a press between two frames is
// never lost and never counted twice; duck is a held state. Pointer clicks are reported with
// canvas coordinates, and clicks on a registered button report that button's id instead of a jump.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW', 'KeyJ']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Enter', 'KeyR']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);

export function createInput(canvas) {
  let actions = 0;
  let duck = false;
  let clicks = [];
  let buttons = [];

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (JUMP_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_JUMP | ACTION_CONFIRM;
    } else if (DUCK_KEYS.has(event.code)) {
      duck = true;
    } else if (CONFIRM_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (MUTE_KEYS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else {
      return;
    }
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (DUCK_KEYS.has(event.code)) duck = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of duck on blur.
  window.addEventListener('blur', () => {
    duck = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toCanvas(event);
    for (const button of buttons) {
      if (point.x >= button.x && point.x <= button.x + button.w && point.y >= button.y && point.y <= button.y + button.h) {
        clicks.push({ id: button.id, x: point.x, y: point.y });
        return;
      }
    }
    clicks.push({ id: 'canvas', x: point.x, y: point.y });
    actions |= ACTION_JUMP | ACTION_CONFIRM;
  });

  return {
    /** Whether the duck key is held right now. */
    duckHeld() {
      return duck;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The pointer clicks since the last call, each with an id and canvas coordinates. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** The clickable buttons for this frame, each {id, x, y, w, h} in canvas coordinates. */
    setButtons(list) {
      buttons = list;
    },
  };
}
