// Keyboard and mouse state, with edge-triggered key presses.
export const keys = new Set();
export const pressed = new Set();
export const mouse = { x: 640, y: 360, down: false, clicked: false };

export function installInput(canvas, onAnyKey) {
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
    onAnyKey();
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  // Losing focus mid-keypress must not leave the hero walking forever.
  addEventListener('blur', () => { keys.clear(); pressed.clear(); mouse.down = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; mouse.clicked = true; onAnyKey(); });
  addEventListener('mouseup', () => { mouse.down = false; });
}
export function moveVector() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, moving: x !== 0 || y !== 0 };
}
export function endFrameInput() { pressed.clear(); mouse.clicked = false; }
