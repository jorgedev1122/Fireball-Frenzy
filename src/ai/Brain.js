import { AI_PROFILES } from "../data/characters.js";
import { dist, normalize, randomIn } from "../core/utils.js";

/** Deterministic state selection with profile-weighted decisions, not random wandering. */
export class Brain {
  constructor(level = "boa") {
    this.profile = AI_PROFILES[level];
    this.state = "SURVIVE";
    this.thinkIn = 0;
    this.target = null;
    this.throwIn = 0;
  }
  update(bot, game, dt) {
    if (!bot.alive) return { x: 0, y: 0 };
    this.thinkIn -= dt;
    this.throwIn -= dt;
    const enemies = game.players.filter((p) => p.alive && p !== bot);
    const ball = game.ball;
    if (this.thinkIn <= 0) {
      this.thinkIn = this.profile.reaction;
      this.target = this.selectTarget(bot, enemies);
      this.state = bot.hasBall ? "ATTACK" : ball.free ? "SEEK" : "SURVIVE";
    }
    let move = { x: 0, y: 0 };
    if (!this.target) return move;
    const toBall = normalize(ball.x - bot.x, ball.y - bot.y),
      toTarget = normalize(this.target.x - bot.x, this.target.y - bot.y),
      dTarget = dist(bot, this.target);
    if (
      !bot.hasBall &&
      ball.flight > 0 &&
      ball.thrower !== bot &&
      dist(bot, ball) < 150
    ) {
      if (Math.random() < this.profile.dodge && bot.dashCooldown <= 0) {
        bot.dash({ x: -toBall.y, y: toBall.x });
        game.audio.play("dash");
      }
      if (Math.random() < this.profile.catch) {
        bot.attemptCatch(ball);
      }
    }
    if (this.state === "SEEK") {
      move = toBall;
      if (dist(bot, ball) < 40) ball.pick(bot);
    }
    if (this.state === "SURVIVE") {
      move =
        dTarget < 230
          ? { x: -toTarget.x, y: -toTarget.y }
          : { x: toTarget.y, y: -toTarget.x };
      if (ball.free && Math.random() < this.profile.chase * 0.02) move = toBall;
    }
    if (this.state === "ATTACK") {
      bot.angle = Math.atan2(this.target.y - bot.y, this.target.x - bot.x);
      move =
        dTarget < 180
          ? { x: -toTarget.x, y: -toTarget.y }
          : { x: toTarget.y * 0.4, y: toTarget.x * 0.4 };
      if (this.throwIn <= 0 && dTarget < 640) {
        const error = (1 - this.profile.aim) * randomIn(-0.7, 0.7);
        bot.angle += error;
        game.ball.throw(bot, 0.5 + this.profile.aim * 0.5);
        game.audio.play("throw");
        this.throwIn = 0.5 + this.profile.error;
      }
    }
    return move;
  }
  selectTarget(bot, enemies) {
    if (!enemies.length) return null;
    const sorted = enemies
      .map((enemy) => ({ enemy, distance: dist(bot, enemy) }))
      .sort((a, b) => a.distance - b.distance);

    const nearest = sorted[0];
    const mediumRange = sorted.find(
      (entry) => Math.abs(entry.distance - 390) < 140,
    );

    const useNearest = Math.random() < 0.72;
    if (useNearest) return nearest?.enemy || null;

    return mediumRange?.enemy || nearest?.enemy || null;
  }
}
