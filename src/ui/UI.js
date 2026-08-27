import { CHARACTERS } from "../data/characters.js";
export class UI {
  constructor(audio) {
    this.audio = audio;
    this.main = document.querySelector("#mainMenu");
    this.screens = [...document.querySelectorAll(".screen")];
    this.hud = document.querySelector("#hud");
    this.result = document.querySelector("#matchResult");
    this.catchWrap = document.querySelector(".dash-wrap");
    this.catchWrap.style.display = "none";
    this.catchLabel = document.querySelector(".stamina-wrap span");
    this.catchMeter = document.querySelector("#staminaBar");
    this.characters = CHARACTERS;
    this.currentCharacterIndex = 0;
    this.populateCharacters();
    this.bind();
  }
  bind() {
    document.addEventListener("click", (e) => {
      const action = e.target.closest("[data-action]")?.dataset.action;
      if (!action) return;
      this.audio.start();
      this.audio.play("click");
      if (action === "characters") this.show("#characterMenu");
      if (action === "settings") this.show("#settingsMenu");
      if (action === "credits") this.show("#creditsMenu");
      if (action === "back" || action === "menu") this.show("#mainMenu");
      if (action === "prev-character") this.changeCharacter(-1);
      if (action === "next-character") this.changeCharacter(1);
      if (action === "exit") {
        window.close();
      }
    });
    document.querySelector("#musicVolume").oninput = (e) =>
      (this.audio.musicVolume = +e.target.value);
    document.querySelector("#sfxVolume").oninput = (e) =>
      (this.audio.sfxVolume = +e.target.value);
  }
  populateCharacters() {
    const root = document.querySelector("#characterCards");
    const detail = document.querySelector("#characterDetail");
    root.innerHTML = "";
    this.characters.forEach((c, index) => {
      const card = document.createElement("button");
      card.className = "character-card";
      card.setAttribute("aria-label", `Selecionar ${c.name}`);
      card.innerHTML = `<img src="${c.cardImage}" alt="Carta de ${c.name}" onerror="this.classList.add('missing-card')"><span class="card-placeholder">Coloque a carta PNG em<br>assets/images/cards/jorge-card.png</span>`;
      card.onclick = () => this.selectCharacter(index);
      root.append(card);
    });
    this.selectCharacter(this.currentCharacterIndex, detail);
  }

  selectCharacter(index, detail = document.querySelector("#characterDetail")) {
    this.currentCharacterIndex =
      (index + this.characters.length) % this.characters.length;
    const character = this.characters[this.currentCharacterIndex];
    const cards = [...document.querySelectorAll(".character-card")];
    cards.forEach((card, cardIndex) => {
      card.classList.toggle(
        "is-active",
        cardIndex === this.currentCharacterIndex,
      );
    });
    detail.innerHTML = `<div class="character-detail-card"><p class="detail-label">${character.rarity.toUpperCase()} · ${character.className}</p><h3>${character.name} <small>OVR ${character.overall}</small></h3><p>${character.bio}</p></div>`;
  }

  changeCharacter(direction) {
    this.selectCharacter(this.currentCharacterIndex + direction);
  }
  show(selector) {
    this.screens.forEach((s) =>
      s.classList.toggle("active", `#${s.id}` === selector),
    );
    if (selector === "#mainMenu") {
      this.hud.classList.add("hidden");
      this.result.classList.add("hidden");
    }
  }
  start() {
    this.screens.forEach((s) => s.classList.remove("active"));
    this.hud.classList.remove("hidden");
    this.result.classList.add("hidden");
  }
  update(game, fps) {
    const p = game.human,
      owner = game.ball.owner;
    document.querySelector("#playerInfo").textContent =
      `${p.name} · OVR ${p.character.overall}`;
    document.querySelector("#survivors").textContent =
      `${game.players.filter((p) => p.alive).length} SOBREVIVENTES`;
    document.querySelector("#timer").textContent =
      game.countdown > 0
        ? `COMEÇA EM ${Math.ceil(game.countdown)}`
        : `${String(Math.floor(game.elapsed / 60)).padStart(2, "0")}:${String(Math.floor(game.elapsed % 60)).padStart(2, "0")}`;
    document.querySelector("#ballOwner").textContent = owner
      ? `BOLA: ${owner.name}`
      : "BOLA LIVRE";
    document.querySelector("#staminaBar").style.width = `${p.stamina}%`;
    document.querySelector("#dashText").textContent = p.dashCooldown
      ? "DASH " + p.dashCooldown.toFixed(1) + "s"
      : "DASH PRONTO";
    document.querySelector("#fps").textContent = `${fps} FPS`;
  }
  updateCatch(player) {
    const ready = 1 - player.catchCooldown / 1.25;
    this.catchLabel.textContent = player.catchCooldown
      ? `AGARRAR ${player.catchCooldown.toFixed(1)}s`
      : "AGARRAR PRONTO";
    this.catchMeter.style.width = `${Math.max(0, ready) * 100}%`;
  }
  end(won) {
    this.result.classList.remove("hidden");
    document.querySelector("#resultTitle").textContent = won
      ? "VITÓRIA!"
      : "VOCÊ PERDEU";
    document.querySelector("#resultText").textContent = won
      ? "Você foi o último sobrevivente da arena."
      : "A arena continua sem você.";
  }
}
