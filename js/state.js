(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  // Estado central em memória (salvamento local será adicionado depois)
  const state = {
    playersCount: 4,
    players: [],
    rounds: 4,
    currentRound: 1,
    currentPlayerIndex: 0,
    gameScores: {}, // { playerName: [r1, r2, ...] }
    history: [],
    currentGame: null
  };

  function resetGameState() {
    state.currentPlayerIndex = 0;
    state.players = [];
    state.gameScores = {};
    state.currentRound = 1;
    state.currentGame = null;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  window.BlitzApp.state = state;
  window.BlitzApp.resetGameState = resetGameState;
  window.BlitzApp.escapeHtml = escapeHtml;
})();