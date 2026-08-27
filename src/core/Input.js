/** Input is event-driven so the game loop only reads a stable current state. */
export class Input {
  constructor(canvas) {
    this.keys = new Set(); this.pressedKeys = new Set(); this.mouse = { x: 0, y: 0, down: false, pressed: false, released: false };
    addEventListener('keydown', e => { if(!this.keys.has(e.code))this.pressedKeys.add(e.code); this.keys.add(e.code); if (['Space','KeyE'].includes(e.code)) e.preventDefault(); });
    addEventListener('keyup', e => this.keys.delete(e.code));
    // Coordinates remain in CSS pixels; the Canvas backing-store scale is purely visual.
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); this.mouse.x = e.clientX-r.left; this.mouse.y = e.clientY-r.top; });
    canvas.addEventListener('pointerdown', e => { if (e.button === 0) { this.mouse.down = true; this.mouse.pressed = true; } });
    addEventListener('pointerup', e => { if (e.button === 0) { this.mouse.down = false; this.mouse.released = true; } });
  }
  wasPressed(code) { return this.pressedKeys.has(code); }
  consumeFrame() { this.mouse.pressed = false; this.mouse.released = false; this.pressedKeys.clear(); }
}
