// Keyboard and mouse input for the lantern-keeper.
export function createInputState(canvas) {
  const input = { keys: new Set(), pointerX: 640, pointerY: 400, pointerDown: false, pressed: new Set() };
  window.addEventListener('keydown', (event) => {
    if (!input.keys.has(event.code)) input.pressed.add(event.code);
    input.keys.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => { input.keys.delete(event.code); });
  const toCanvasPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    input.pointerX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.pointerY = ((event.clientY - rect.top) / rect.height) * canvas.height;
  };
  canvas.addEventListener('pointermove', toCanvasPoint);
  canvas.addEventListener('pointerdown', (event) => { toCanvasPoint(event); input.pointerDown = true; input.pressed.add('Pointer'); });
  window.addEventListener('pointerup', () => { input.pointerDown = false; });
  return input;
}

export function consumePress(input, code) {
  if (input.pressed.has(code)) { input.pressed.delete(code); return true; }
  return false;
}

export function clearPresses(input) {
  input.pressed.clear();
}
