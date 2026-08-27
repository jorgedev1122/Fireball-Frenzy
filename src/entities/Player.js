import { clamp, normalize } from "../core/utils.js";

export class Player {
  constructor({ id, name, character, x, y, color, isHuman = false }) {
    this.id = id;
    this.name = name;
    this.character = character;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.color = color;
    this.isHuman = isHuman;
    this.radius = 20;
    this.alive = true;
    this.stamina = 100;
    this.dashCooldown = 0;
    this.dashTime = 0;
    this.invulnerable = 0;
    this.hasBall = false;
    this.charging = 0;
    this.catchTime = 0;
    this.catchCooldown = 0;
    this.pickupRequest = 0;
    this.trail = [];
    this.sprite = new Image();
    this.sprite.src = "./assets/player-head.png";
  }
  get attr() {
    return this.character.attributes;
  }
  update(dt, move, aim) {
    if (!this.alive) return;
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.dashTime = Math.max(0, this.dashTime - dt);
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.catchTime = Math.max(0, this.catchTime - dt);
    this.catchCooldown = Math.max(0, this.catchCooldown - dt);
    this.pickupRequest = Math.max(0, this.pickupRequest - dt);
    if (aim) this.angle = Math.atan2(aim.y - this.y, aim.x - this.x);
    const dir = normalize(move.x, move.y),
      moving = move.x || move.y;
    const speed = (190 + this.attr.vel * 1.25) * (this.dashTime > 0 ? 2.7 : 1);
    const targetX = moving ? dir.x * speed : 0,
      targetY = moving ? dir.y * speed : 0,
      accel = this.dashTime > 0 ? 18 : 10;
    this.vx += (targetX - this.vx) * Math.min(1, accel * dt);
    this.vy += (targetY - this.vy) * Math.min(1, accel * dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.trail.unshift({ x: this.x, y: this.y, a: 1 });
    if (this.trail.length > 8) this.trail.length = 8;
    this.trail.forEach((p) => (p.a -= dt * 6));
  }
  dash(move) {
    if (this.dashCooldown > 0 || !this.alive) return false;
    const hasMove = move.x !== 0 || move.y !== 0;
    const d = hasMove
      ? normalize(move.x, move.y)
      : { x: Math.cos(this.angle), y: Math.sin(this.angle) };
    this.vx = d.x * (940 + this.attr.esq * 3);
    this.vy = d.y * (940 + this.attr.esq * 3);
    this.dashTime = 0.23;
    this.invulnerable = 0.28 + this.attr.esq / 500;
    this.dashCooldown = 1.5;
    return true;
  }
  attemptCatch(ball) {
    if (this.catchCooldown > 0) return false;
    const speed = Math.hypot(ball.vx, ball.vy);
    const arm = ball.thrower?.attr.arm ?? 50;
    this.catchTime = clamp(
      (0.08 + this.attr.peg / 620) *
        (1 - arm / 260) *
        (1 - clamp(speed / 1800, 0, 0.42)),
      0.045,
      0.22,
    );
    this.catchCooldown = 1.25;
    return true;
  }
  requestPickup() {
    this.pickupRequest = 0.45;
  }
  draw(ctx) {
    if (!this.alive) return;
    for (const p of this.trail) {
      if (!p || p.a <= 0) continue;
      ctx.fillStyle =
        this.color +
        Math.floor(p.a * 35)
          .toString(16)
          .padStart(2, "0");
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.radius * p.a * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    const size = 34;
    if (this.isHuman && this.sprite.complete) {
      ctx.shadowColor = "rgba(0,0,0,.45)";
      ctx.shadowBlur = 10;
      ctx.drawImage(this.sprite, -size / 2, -size / 2, size, size);
    } else {
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 10;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
    ctx.fillStyle = "#e8edf7";
    ctx.font = "700 11px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(this.name, this.x, this.y - 31);
    if (this.catchTime > 0) {
      ctx.strokeStyle = "#7b8ba6";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
