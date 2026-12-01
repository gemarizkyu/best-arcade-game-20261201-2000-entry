// Keyboard + mouse input for Glowmoth Garden.
// One clear job: turn raw DOM events into one clean per-frame input state.

export function createInput(canvas) {
  const keys = new Set();
  const state = {
    moveX: 0,
    moveY: 0,
    mouseX: 640,
    mouseY: 360,
    mouseActive: false,
    dashPressed: false,
    pausePressed: false,
    restartPressed: false,
    anyKeyPressed: false,
  };

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  function updateMove() {
    const x = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0);
    const y = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
    const len = Math.hypot(x, y) || 1;
    state.moveX = x / len;
    state.moveY = y / len;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    const dir = KEYMAP[event.code];
    if (dir) {
      if (!event.repeat) keys.add(dir);
      state.mouseActive = false;
    }
    if (event.code === 'Space' && !event.repeat) state.dashPressed = true;
    if (event.code === 'KeyP' && !event.repeat) state.pausePressed = true;
    if (event.code === 'KeyR' && !event.repeat) state.restartPressed = true;
    if (event.code === 'Enter' && !event.repeat) state.anyKeyPressed = true;
    updateMove();
  });
  window.addEventListener('keyup', (event) => {
    const dir = KEYMAP[event.code];
    if (dir) keys.delete(dir);
    updateMove();
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    state.mouseActive = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0) state.dashPressed = true;
    state.anyKeyPressed = true;
  });
  canvas.addEventListener('click', () => { state.anyKeyPressed = true; });

  // Edge-triggered flags are consumed once per frame by the game loop.
  // Holding a key never re-fires them: dash, pause and restart are single taps.
  state.consumeDash = () => {
    const v = state.dashPressed;
    state.dashPressed = false;
    return v;
  };
  state.consumePause = () => {
    const v = state.pausePressed;
    state.pausePressed = false;
    return v;
  };
  state.consumeRestart = () => {
    const v = state.restartPressed;
    state.restartPressed = false;
    return v;
  };
  state.consumeAnyKey = () => {
    const v = state.anyKeyPressed;
    state.anyKeyPressed = false;
    return v;
  };

  return state;
}
