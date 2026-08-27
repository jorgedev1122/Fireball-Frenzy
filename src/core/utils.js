export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const length = (x, y) => Math.hypot(x, y);
export const normalize = (x, y) => { const size = length(x, y) || 1; return { x: x / size, y: y / size }; };
export const dist = (a, b) => length(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
export const randomIn = (min, max) => min + Math.random() * (max - min);
