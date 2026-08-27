import { Input } from "./core/Input.js";
import { AudioSystem } from "./core/Audio.js";
import { Player } from "./entities/Player.js";
import { Ball } from "./entities/Ball.js";
import { Brain } from "./ai/Brain.js";
import { CHARACTERS } from "./data/characters.js";
import { UI } from "./ui/UI.js";
import { clamp, dist, lerp } from "./core/utils.js";

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    addEventListener("resize", () => this.resize());
    this.input = new Input(canvas);
    this.audio = new AudioSystem();
    this.ui = new UI(this.audio);
    this.arena = { width: 1600, height: 960 };
    this.camera = { x: 0, y: 0, shake: 0 };
    this.shakeEnabled = true;
    this.fov = 1;
    this.fovSlider = document.querySelector("#fovSlider");
    this.fovSlider.addEventListener(
      "input",
      (e) => (this.fov = +e.target.value),
    );
    document
      .querySelector("#screenShake")
      .addEventListener(
        "change",
        (e) => (this.shakeEnabled = e.target.checked),
      );
    this.running = false;
    this.last = 0;
    this.fps = 60;
    this.frames = 0;
    this.fpsClock = 0;
    this.bindUI();
    requestAnimationFrame((t) => this.loop(t));
  }
  resize() {
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.floor(innerWidth * this.pixelRatio);
    this.canvas.height = Math.floor(innerHeight * this.pixelRatio);
    this.canvas.style.width = innerWidth + "px";
    this.canvas.style.height = innerHeight + "px";
    this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.width = innerWidth;
    this.height = innerHeight;
  }
  bindUI() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-action]")?.dataset.action;
      if (a === "play" || a === "restart") this.start();
      if (a === "menu") this.running = false;
    });
  }
  start() {
    this.audio.start();
    const c = CHARACTERS[0];
    this.players = [
      new Player({
        id: "human",
        name: "JORGE",
        character: c,
        x: 800,
        y: 700,
        color: "#ffb32c",
        isHuman: true,
      }),
      new Player({
        id: "ai1",
        name: "NOVA",
        character: c,
        x: 350,
        y: 260,
        color: "#5ce1e6",
      }),
      new Player({
        id: "ai2",
        name: "VEX",
        character: c,
        x: 1250,
        y: 260,
        color: "#ae75ff",
      }),
      new Player({
        id: "ai3",
        name: "KIRA",
        character: c,
        x: 1200,
        y: 730,
        color: "#ff5e86",
      }),
    ];
    this.human = this.players[0];
    this.brains = new Map([
      [this.players[1], new Brain("media")],
      [this.players[2], new Brain("boa")],
      [this.players[3], new Brain("insana")],
    ]);
    this.ball = new Ball(800, 480);
    this.events = [];
    this.elapsed = 0;
    this.countdown = 3;
    this.running = true;
    this.ended = false;
    this.camera.x = this.human.x - this.width / 2;
    this.camera.y = this.human.y - this.height / 2;
    this.ui.start();
  }
  loop(time) {
    const dt = Math.min(0.033, (time - this.last) / 1000 || 0);
    this.last = time;
    if (this.running) this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
  update(dt) {
    this.elapsed += dt;
    this.frames++;
    this.fpsClock += dt;
    if (this.fpsClock > 1) {
      this.fps = Math.round(this.frames / this.fpsClock);
      this.frames = 0;
      this.fpsClock = 0;
    }
    const p = this.human;
    const aim = {
      x: this.input.mouse.x + this.camera.x,
      y: this.input.mouse.y + this.camera.y,
    };
    const move = {
      x:
        (this.input.keys.has("KeyD") ? 1 : 0) -
        (this.input.keys.has("KeyA") ? 1 : 0),
      y:
        (this.input.keys.has("KeyS") ? 1 : 0) -
        (this.input.keys.has("KeyW") ? 1 : 0),
    };
    const preparing = this.countdown > 0;
    if (preparing) this.countdown = Math.max(0, this.countdown - dt);
    p.update(dt, preparing ? { x: 0, y: 0 } : move, aim);
    if (!preparing && this.input.keys.has("Space")) {
      if (p.dash(move)) this.audio.play("dash");
    }
    if (!preparing && this.input.wasPressed("KeyE")) {
      p.attemptCatch(this.ball);
      p.requestPickup();
    }
    if (!preparing && !p.hasBall && this.ball.free && p.pickupRequest > 0)
      this.ball.pick(p, 92);
    if (p.hasBall && this.input.mouse.pressed && !preparing) {
      this.ball.throw(p, 1);
      this.audio.play("throw");
    }
    for (const bot of this.players.slice(1)) {
      const b = this.brains.get(bot);
      const bm = preparing ? { x: 0, y: 0 } : b.update(bot, this, dt);
      bot.update(dt, bm, {
        x: bot.x + Math.cos(bot.angle),
        y: bot.y + Math.sin(bot.angle),
      });
    }
    this.ball.update(dt, this.arena, this.players, this.events);
    for (const q of this.players) {
      q.x = clamp(q.x, q.radius, this.arena.width - q.radius);
      q.y = clamp(q.y, q.radius, this.arena.height - q.radius);
    }
    this.handleEvents();
    this.camera.x = lerp(this.camera.x, p.x - this.width / 2, 0.09);
    this.camera.y = lerp(this.camera.y, p.y - this.height / 2, 0.09);
    this.camera.x = clamp(
      this.camera.x,
      0,
      Math.max(0, this.arena.width - this.width),
    );
    this.camera.y = clamp(
      this.camera.y,
      0,
      Math.max(0, this.arena.height - this.height),
    );
    this.camera.shake = Math.max(0, this.camera.shake - dt * 8);
    this.ui.update(this, this.fps);
    this.ui.updateCatch(p);
    this.input.consumeFrame();
    const alive = this.players.filter((x) => x.alive);
    if (!this.ended && (!p.alive || alive.length <= 1)) {
      this.ended = true;
      this.running = false;
      this.ui.end(p.alive && alive.length === 1);
    }
  }
  handleEvents() {
    for (const e of this.events) {
      if (e.type === "hit") {
        this.audio.play("hit");
        this.audio.play("eliminate");
        if (this.shakeEnabled) this.camera.shake = 1;
      }
      if (e.type === "catch") this.audio.play("catch");
    }
    this.events.length = 0;
  }
  render() {
    const ctx = this.ctx,
      w = this.width,
      h = this.height;
    ctx.clearRect(0, 0, w, h);
    if (!this.running) {
      if (!document.querySelector("#mainMenu").classList.contains("active"))
        return;
      this.drawMenuBackground(ctx, w, h);
      return;
    }
    const s = this.camera.shake
      ? (Math.random() - 0.5) * 15 * this.camera.shake
      : 0;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.fov, this.fov);
    ctx.translate(-(w / 2) + s, -(h / 2) + s);
    ctx.translate(-this.camera.x, -this.camera.y);
    this.drawArena(ctx);
    this.ball.draw(ctx);
    for (const p of this.players) p.draw(ctx);
    ctx.restore();
    if (this.human?.hasBall && this.human.charging > 0) {
      ctx.strokeStyle = "#ffc542";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        this.input.mouse.x,
        this.input.mouse.y,
        20 + this.human.charging * 25,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.human.charging,
      );
      ctx.stroke();
    }
  }
  drawMenuBackground(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#0e1424");
    g.addColorStop(1, "#1b1023");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#263250";
    ctx.lineWidth = 1;
    for (let x = -h; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }
  }
  drawArena(ctx) {
    ctx.fillStyle = "#182235";
    ctx.fillRect(0, 0, this.arena.width, this.arena.height);
    ctx.fillStyle = "#121a29";
    for (let x = 0; x < this.arena.width; x += 80)
      for (let y = 0; y < this.arena.height; y += 80)
        ctx.fillRect(x + 1, y + 1, 78, 78);
    ctx.strokeStyle = "#5f769b";
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, this.arena.width, this.arena.height);
    ctx.strokeStyle = "#e9f2ff33";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(800, 480, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ff5d2415";
    ctx.fillRect(10, 10, this.arena.width - 20, this.arena.height - 20);
  }
}
