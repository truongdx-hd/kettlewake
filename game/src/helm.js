// Keyboard and mouse, turned into what the pilot wants.
const held = new Set();
const mouse = { x: 0, y: 0, down: false, right: false };
const STEER = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'thrust', ArrowUp: 'thrust', KeyS: 'brake', ArrowDown: 'brake' };

/** onKey gets each fresh key press by its code; held keys and the mouse are read with readHelm. */
export function takeTheHelm(canvas, onKey) {
  addEventListener('keydown', (e) => {
    if (STEER[e.code]) held.add(STEER[e.code]);
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (!e.repeat) onKey(e.code);
  });
  addEventListener('keyup', (e) => held.delete(STEER[e.code]));
  addEventListener('blur', () => { held.clear(); mouse.down = mouse.right = false; });
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  canvas.addEventListener('mousedown', (e) => { if (e.button === 2) mouse.right = true; else mouse.down = true; });
  addEventListener('mouseup', () => { mouse.down = mouse.right = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

export function readHelm(shipOnScreen) {
  return {
    turn: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0),
    thrust: held.has('thrust') || mouse.down,
    brake: held.has('brake') || mouse.right,
    aim: mouse.down ? Math.atan2(mouse.y - shipOnScreen.y, mouse.x - shipOnScreen.x) : null,
  };
}

export const mouseAt = () => mouse;
