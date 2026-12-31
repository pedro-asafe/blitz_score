(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const els = {
    playersCount: document.getElementById("players-count"),
    roundsCount: document.getElementById("rounds-count"),
    playerTitle: document.getElementById("player-title"),
    playerProgress: document.getElementById("player-progress"),
    playerNameInput: document.getElementById("player-name-input"),
    nextPlayerBtn: document.getElementById("next-player-btn"),
    btnGoPlayers: document.getElementById("btn-go-players"),
    btnConfigBack: document.getElementById("btn-config-back"),
    btnSkipPlayer: document.getElementById("btn-skip-player"),
    btnPlayersBack: document.getElementById("btn-players-back")
  };

  function openConfig() {
    const { state } = window.BlitzApp;
    window.BlitzApp.resetGameState();

    const prefRounds = state.settings.defaultRounds;
    if (els.roundsCount && ["3", "4", "5"].includes(prefRounds)) {
      els.roundsCount.value = prefRounds;
    }

    window.BlitzApp.nav.showScreen("setup-config-screen");
  }

  function goToPlayerSetup() {
    const { state, nav } = window.BlitzApp;

    state.playersCount = parseInt(els.playersCount.value, 10);
    state.rounds = parseInt(els.roundsCount.value, 10);
    state.players = [];
    state.currentPlayerIndex = 0;

    nav.showScreen("setup-players-screen");
    updatePlayerSetupUI();
  }

  function updatePlayerSetupUI() {
    const { state } = window.BlitzApp;
    const playerNum = state.currentPlayerIndex + 1;

    els.playerTitle.textContent = `Nome do Jogador ${playerNum}`;

    els.playerProgress.innerHTML = "";
    for (let i = 0; i < state.playersCount; i++) {
      const dot = document.createElement("span");
      if (i < state.currentPlayerIndex) {
        dot.className = "progress-dot done";
      } else if (i === state.currentPlayerIndex) {
        dot.className = "progress-dot active";
      } else {
        dot.className = "progress-dot";
      }
      els.playerProgress.appendChild(dot);
    }

    els.playerNameInput.value = "";
    els.playerNameInput.focus();

    els.nextPlayerBtn.textContent =
      state.currentPlayerIndex === state.playersCount - 1
        ? "Iniciar Jogo!"
        : "Próximo Jogador";
  }

  function registerCurrentPlayer(forceDefault = false) {
    const { state } = window.BlitzApp;
    const playerNum = state.currentPlayerIndex + 1;
    const typedName = forceDefault ? "" : els.playerNameInput.value.trim();
    const playerName = typedName || `Jogador ${playerNum}`;

    state.players.push(playerName);
    state.currentPlayerIndex++;

    if (state.currentPlayerIndex < state.playersCount) {
      updatePlayerSetupUI();
    } else {
      window.BlitzApp.game.start();
    }
  }

  function init() {
    if (els.btnGoPlayers) {
      els.btnGoPlayers.addEventListener("click", goToPlayerSetup);
    }
    if (els.btnConfigBack) {
      els.btnConfigBack.addEventListener("click", () => window.BlitzApp.nav.showHome(true));
    }
    if (els.nextPlayerBtn) {
      els.nextPlayerBtn.addEventListener("click", () => registerCurrentPlayer(false));
    }
    if (els.btnSkipPlayer) {
      // Corrigido: agora pula o jogador atual atribuindo o nome padrão
      els.btnSkipPlayer.addEventListener("click", () => registerCurrentPlayer(true));
    }
    if (els.btnPlayersBack) {
      els.btnPlayersBack.addEventListener("click", () => {
        window.BlitzApp.nav.showScreen("setup-config-screen");
      });
    }
    if (els.playerNameInput) {
      els.playerNameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          registerCurrentPlayer(false);
        }
      });
    }
  }

  window.BlitzApp.setup = {
    init,
    openConfig
  };
})();